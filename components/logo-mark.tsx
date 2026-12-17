import Image from 'next/image'
import './logo-mark.css'

export function LogoMark() {
  return (
    <span className="logo-mark">
      <Image
        src="/images/sudi-logo-on-navy.svg"
        alt="Sudi David"
        width={145}
        height={31}
        className="logo-mark-dark"
        loading="eager"
      />
      <Image
        src="/images/sudi-logo-on-white.svg"
        alt="Sudi David"
        width={145}
        height={31}
        className="logo-mark-light"
        loading="eager"
      />
    </span>
  )
}
