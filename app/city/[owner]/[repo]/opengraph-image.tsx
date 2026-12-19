import { ImageResponse } from "next/og";
import { repoSegmentSchema } from "@/lib/validations/api";
import { findByRepo } from "@/service/city/city.query";

export const alt = "Ciudad 3D de un repositorio en Repolis";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PLAN = 470; // lado en px del plano visto desde arriba
const LEVEL_COLORS = ["#161c24", "#232b36", "#2c3644"];

export default async function Image({ params }: { params: Promise<{ owner: string; repo: string }> }) {
  const { owner, repo } = await params;
  const parsedOwner = repoSegmentSchema.safeParse(owner);
  const parsedRepo = repoSegmentSchema.safeParse(repo);
  const city = parsedOwner.success && parsedRepo.success ? await findByRepo(parsedOwner.data, parsedRepo.data) : null;
  const scale = city ? PLAN / Math.max(city.world.w, city.world.d) : 0;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0b0f14", padding: 80, gap: 60 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, gap: 24 }}>
          <div style={{ fontSize: 28, color: "#8a94a3" }}>Repolis</div>
          <div style={{ fontSize: 60, color: "#e8ecf1", fontWeight: 600, wordBreak: "break-all" }}>
            {city?.fullName ?? `${owner}/${repo}`}
          </div>
          {city && (
            <div style={{ display: "flex", gap: 36, fontSize: 30, color: "#8a94a3" }}>
              <div>{`${city.stars.toLocaleString("es-AR")} estrellas`}</div>
              <div>{`${city.stats.files.toLocaleString("es-AR")} archivos`}</div>
            </div>
          )}
        </div>
        {city && (
          <div style={{ display: "flex", position: "relative", width: PLAN, height: PLAN, alignSelf: "center" }}>
            {city.districts
              .filter((district) => district.level <= 2)
              .map((district) => (
                <div
                  key={district.path}
                  style={{
                    position: "absolute",
                    left: (district.x - district.w / 2 + city.world.w / 2) * scale,
                    top: (district.z - district.d / 2 + city.world.d / 2) * scale,
                    width: district.w * scale,
                    height: district.d * scale,
                    background: LEVEL_COLORS[district.level],
                    border: "1px solid #3a4656",
                  }}
                />
              ))}
          </div>
        )}
      </div>
    ),
    size,
  );
}
