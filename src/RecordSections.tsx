import type { label } from "./record";
import copy from "./locales/fr.json";

type RecordSectionsProps = {
  info: ReturnType<typeof label>;
  sector: number;
  choose: (index: number) => void;
};

export function RecordSections({ info, sector, choose }: RecordSectionsProps) {
  return (
    <div className="sectors" role="radiogroup" aria-label={copy.sections + " · " + info.side}>
      {info.sections.map(({ title }, index) => (
        <label key={index}>
          <input
            type="radio"
            name="record-section"
            checked={index === sector}
            onChange={() => choose(index)}
          />
          <span style={index === sector ? { color: info.color } : undefined}>
            {String(index + 1).padStart(2, "0")}
          </span>
          {title}
        </label>
      ))}
    </div>
  );
}
