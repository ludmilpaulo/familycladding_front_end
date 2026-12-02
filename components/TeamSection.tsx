"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchTeamData } from "@/useAPI/fetchData";
import { mediaUrl } from "@/lib/config";
import { TeamMemberData } from "@/types";
import CmsImage from "@/components/CmsImage";

const TeamSection: React.FC = () => {
  const [team, setTeam] = useState<TeamMemberData[]>([]);

  useEffect(() => {
    fetchTeamData()
      .then(setTeam)
      .catch((error) => console.error("Failed to load team:", error));
  }, []);

  if (team.length === 0) return null;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {team.map((member, index) => (
        <motion.article
          key={member.id}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.06 }}
          className="rounded-sm overflow-hidden border border-[var(--border-soft)] bg-white shadow-soft"
        >
          <div className="relative h-64 bg-neutral-200">
            {member.image && (
              <CmsImage
                src={mediaUrl(member.image)}
                alt={member.name}
                fill
                className="object-cover"
                sizes="(max-width:768px) 100vw, 33vw"
              />
            )}
          </div>
          <div className="p-5">
            <h3 className="font-display text-2xl text-brand-ink">{member.name}</h3>
            <p className="text-sm text-brand-gold-deep font-semibold mt-1">{member.title}</p>
            {member.bio && (
              <p className="mt-3 text-sm text-[var(--text-secondary)] line-clamp-3">{member.bio}</p>
            )}
          </div>
        </motion.article>
      ))}
    </div>
  );
};

export default TeamSection;
