"use client";
import Link from "next/link";
import type { CmsProject } from "@/lib/cms/types";
import { SwipeGallery } from "./swipe-gallery";
import "./project-gallery.css";

export function ProjectGallery({
  onOpen,
  projects,
}: {
  projects: CmsProject[];
  onOpen: (project: CmsProject) => void;
}) {
  return (
    <section className="work" id="work" aria-label="Selected case studies">
      <div className="work-stage">
        <div className="work-grid">
          {projects.map((project, index) => (
            <article className="work-item" key={project.id}>
              <button
                className="work-card"
                onClick={() => onOpen(project)}
                aria-label={`Explore ${project.client}: ${project.title}`}
              >
                <div className="work-card-image">
                  <img
                    src={project.cover.src}
                    alt={
                      project.cover.alt || `${project.client}: ${project.title}`
                    }
                    width={project.cover.width}
                    height={project.cover.height}
                    loading="eager"
                    fetchPriority={index === 0 ? "high" : "auto"}
                    style={{ objectPosition: project.cover.position }}
                  />
                  <span className="work-card-open" aria-hidden="true">
                    ↗
                  </span>
                </div>
                <div className="work-card-label">
                  <span>{project.client}</span>
                  <span>{project.title}</span>
                </div>
              </button>
              <div className="work-mobile">
                <SwipeGallery
                  images={[
                    project.cover,
                    ...project.gallery.filter(
                      (image) => image.src !== project.cover.src,
                    ),
                  ]}
                  label={`${project.client}: ${project.title} photos`}
                />
                <Link className="work-card-label" href={`/work/${project.id}`}>
                  <span>{project.client}</span>
                  <span>{project.title} ↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
