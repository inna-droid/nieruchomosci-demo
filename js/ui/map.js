import { districts, vistula } from "../data/districts.js";

const vistulaPath = `M${vistula.map((point) => point.join(" ")).join(" L")}`;

// The map is drawn in two passes so that labels always sit above the river line.
export function renderDistrictMap(svg, { counts = {}, selected = "", onSelect } = {}) {
  const interactive = typeof onSelect === "function";

  const shapes = districts
    .map((district) => {
      const count = counts[district.id] ?? 0;
      const classes = ["district", district.id === selected && "on", interactive && !count && "empty"]
        .filter(Boolean)
        .join(" ");
      const a11y = interactive
        ? `tabindex="0" role="button" aria-pressed="${district.id === selected}" aria-label="${district.name}: ${count}"`
        : "";
      return `<g class="${classes}" data-district="${district.id}" ${a11y}><path d="${district.path}"/></g>`;
    })
    .join("");

  const labels = districts
    .map((district) => {
      const [x, y] = district.label;
      const count = counts[district.id] ?? 0;
      const countText =
        interactive && count
          ? `<text class="n" x="${x}" y="${y + 14}" text-anchor="middle">${count}</text>`
          : "";
      return `<g class="district-label${district.id === selected ? " on" : ""}"><text x="${x}" y="${y}" text-anchor="middle">${district.name}</text>${countText}</g>`;
    })
    .join("");

  const [riverX, riverY] = vistula[8];
  svg.innerHTML = `${shapes}<path class="river" d="${vistulaPath}"/><path class="river-hl" d="${vistulaPath}"/>${labels}<text x="${riverX + 12}" y="${riverY - 4}" class="wisla">Wisła</text>`;

  if (!interactive) return;
  svg.querySelectorAll(".district").forEach((shape) => {
    const select = () => onSelect(shape.dataset.district === selected ? "" : shape.dataset.district);
    shape.addEventListener("click", select);
    shape.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select();
      }
    });
  });
}

export const districtName = (id) => districts.find((district) => district.id === id)?.name ?? id;
