import { ProjectFolio } from '@/components/project-folio'
import type { Project } from '@/lib/content.types'
import './project-artwork.css'

export function ProjectArtwork({ project, sizes }: { project: Project; sizes: string }) {
  return (
    <div className="project-artwork" data-project={project.slug}>
      <ProjectFolio
        src={project.cover || undefined}
        alt=""
        title={project.title}
        presentation={project.coverPresentation}
        logo={project.logo}
        sizes={sizes}
      />
    </div>
  )
}
