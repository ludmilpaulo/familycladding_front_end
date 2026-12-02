"use client";

import React, { useEffect, useState } from "react";
import ClientLayout from "@/components/ClientLayout";
import { ClientProject, clientAPI } from "@/lib/clientAPI";

export default function ClientProjectsPage() {
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    clientAPI
      .projects()
      .then(setProjects)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ClientLayout>
      <div className="space-y-6">
        <div>
          <p className="eyebrow !text-brand-gold-deep">Progress</p>
          <div className="gold-rule mt-3 mb-3" />
          <h1 className="font-display text-3xl text-brand-ink">Your projects</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Live status and updates from the Family Cladding studio.
          </p>
        </div>

        {error && (
          <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-40 rounded-sm bg-black/5 animate-pulse" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="admin-card p-8 text-center">
            <p className="font-display text-2xl text-brand-ink">No projects yet</p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Once a project is assigned to your account, progress will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((project) => (
              <article key={project.id} className="admin-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl text-brand-ink">{project.title}</h2>
                    {project.location && (
                      <p className="text-sm text-[var(--text-secondary)] mt-1">{project.location}</p>
                    )}
                  </div>
                  <span className="inline-flex self-start px-2.5 py-1 text-xs font-semibold uppercase tracking-wide rounded-sm bg-brand-black text-brand-gold">
                    {project.status.replace("_", " ")}
                  </span>
                </div>

                {project.description && (
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {project.description}
                  </p>
                )}

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-[var(--text-secondary)]">Progress</span>
                    <span className="font-semibold text-brand-ink">{project.progress_percent}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-black/5 overflow-hidden">
                    <div
                      className="h-full bg-gold-gradient transition-all"
                      style={{ width: `${Math.min(100, project.progress_percent || 0)}%` }}
                    />
                  </div>
                </div>

                {Array.isArray(project.updates) && project.updates.length > 0 && (
                  <div>
                    <p className="admin-label">Updates</p>
                    <ul className="space-y-2 mt-1">
                      {project.updates.map((update, index) => (
                        <li
                          key={`${project.id}-${index}`}
                          className="text-sm border-l-2 border-brand-gold pl-3 text-[var(--text-secondary)]"
                        >
                          {update.date && (
                            <span className="font-semibold text-brand-ink mr-2">{update.date}</span>
                          )}
                          {update.note}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </ClientLayout>
  );
}
