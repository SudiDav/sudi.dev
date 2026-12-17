import AppKit
import CoreImage
import Foundation
import ImageIO
import UniformTypeIdentifiers

guard CommandLine.arguments.count == 4 else {
    fatalError("Usage: swift make_portrait_cutout.swift portrait.jpeg person-mask.png cutout.png")
}

/// Pixels the matte edge is pulled inwards, to drop the studio-white fringe.
let chokeRadius = 1.6
/// Pixels from the edge whose colour is rebuilt from the subject's own interior.
let decontaminationWidth = 2.0
/// Blur radius used to sample the interior colour near the edge.
let interiorSampleRadius = 2.0
/// Width in pixels of the cool rim light that ties the subject to the ink-blue band.
let rimWidth = 3.0
/// Rim light colour (sRGB 0...1), the band's highlight blue.
let rimColor = CIColor(red: 0.62, green: 0.74, blue: 1.0)
/// Rim light strength, 0...1.
let rimStrength = 0.16
/// White balance shift: the studio neutral and the cooler target it is moved to.
let studioNeutral = CIVector(x: 6500, y: 0)
let bandNeutral = CIVector(x: 5600, y: 0)
/// Exposure change in stops, so the studio key light sits in a darker scene.
let exposureShift = -0.14
/// Contrast multiplier that restores punch after the cooler, darker grade.
let finishContrast = 1.07
/// Luminance sharpening that offsets the softness of the 800px source.
let finishSharpness = 0.4

let context = CIContext(options: [.workingColorSpace: CGColorSpace(name: CGColorSpace.sRGB)!])

func loadImage(_ path: String) -> CIImage {
    guard let image = CIImage(contentsOf: URL(fileURLWithPath: path)) else {
        fatalError("Could not read \(path)")
    }
    return image
}

func blurred(_ image: CIImage, _ radius: Double) -> CIImage {
    image.clampedToExtent().applyingGaussianBlur(sigma: radius).cropped(to: image.extent)
}

func eroded(_ image: CIImage, _ radius: Double) -> CIImage {
    image.clampedToExtent()
        .applyingFilter("CIMorphologyMinimum", parameters: [kCIInputRadiusKey: radius])
        .cropped(to: image.extent)
}

func subtracting(_ image: CIImage, from background: CIImage) -> CIImage {
    image.applyingFilter("CISubtractBlendMode", parameters: [kCIInputBackgroundImageKey: background])
}

func scaled(_ image: CIImage, by factor: Double) -> CIImage {
    image.applyingFilter("CIColorMatrix", parameters: [
        "inputRVector": CIVector(x: factor, y: 0, z: 0, w: 0),
        "inputGVector": CIVector(x: 0, y: factor, z: 0, w: 0),
        "inputBVector": CIVector(x: 0, y: 0, z: factor, w: 0),
    ]).applyingFilter("CIColorClamp")
}

func mixed(_ image: CIImage, over background: CIImage, by mask: CIImage) -> CIImage {
    image.applyingFilter("CIBlendWithMask", parameters: [
        kCIInputBackgroundImageKey: background,
        kCIInputMaskImageKey: mask,
    ])
}

func personMatte(_ mask: CIImage, fitting extent: CGRect) -> CIImage {
    let fitted = mask.transformed(by: CGAffineTransform(
        scaleX: extent.width / mask.extent.width,
        y: extent.height / mask.extent.height
    )).cropped(to: extent)
    return blurred(eroded(blurred(fitted, 1.0), chokeRadius), 0.5)
}

func interiorColour(of photo: CIImage, inside matte: CIImage) -> CIImage {
    let core = eroded(matte, decontaminationWidth + 1)
    let black = CIImage(color: .black).cropped(to: photo.extent)
    let weighted = blurred(mixed(photo, over: black, by: core), interiorSampleRadius)
    let weights = blurred(core, interiorSampleRadius)
    return weights.applyingFilter("CIDivideBlendMode", parameters: [kCIInputBackgroundImageKey: weighted])
}

func decontaminated(_ photo: CIImage, matte: CIImage) -> CIImage {
    let edge = scaled(blurred(subtracting(eroded(matte, decontaminationWidth), from: matte), 0.6), by: 1.4)
    return mixed(interiorColour(of: photo, inside: matte), over: photo, by: edge)
}

func graded(_ photo: CIImage) -> CIImage {
    photo
        .applyingFilter("CITemperatureAndTint", parameters: [
            "inputNeutral": studioNeutral,
            "inputTargetNeutral": bandNeutral,
        ])
        .applyingFilter("CIExposureAdjust", parameters: [kCIInputEVKey: exposureShift])
        .applyingFilter("CIColorControls", parameters: [kCIInputContrastKey: finishContrast])
        .applyingFilter("CISharpenLuminance", parameters: [kCIInputSharpnessKey: finishSharpness, kCIInputRadiusKey: 1.2])
        .cropped(to: photo.extent)
}

func rimLit(_ photo: CIImage, matte: CIImage) -> CIImage {
    let band = scaled(blurred(subtracting(eroded(matte, rimWidth), from: matte), 1.0), by: rimStrength)
    let light = CIImage(color: rimColor).cropped(to: photo.extent)
        .applyingFilter("CIMultiplyCompositing", parameters: [kCIInputBackgroundImageKey: band])
    return light.applyingFilter("CIScreenBlendMode", parameters: [kCIInputBackgroundImageKey: photo])
}

func writePNG(_ image: CIImage, to path: String) {
    guard
        let cgImage = context.createCGImage(image, from: image.extent, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!),
        let destination = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, UTType.png.identifier as CFString, 1, nil)
    else {
        fatalError("Could not write \(path)")
    }
    CGImageDestinationAddImage(destination, cgImage, nil)
    CGImageDestinationFinalize(destination)
}

let photo = loadImage(CommandLine.arguments[1])
let matte = personMatte(loadImage(CommandLine.arguments[2]), fitting: photo.extent)
let subject = rimLit(graded(decontaminated(photo, matte: matte)), matte: matte)
let clear = CIImage(color: .clear).cropped(to: photo.extent)
writePNG(mixed(subject, over: clear, by: matte), to: CommandLine.arguments[3])
print("Wrote \(CommandLine.arguments[3]); convert with: cwebp -q 85 -alpha_q 95 cutout.png -o public/images/sudi-cutout.webp")
