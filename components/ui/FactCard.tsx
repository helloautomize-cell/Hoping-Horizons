import Image from "next/image";
import { Icon } from "@/components/brand/Icon";

type Props = {
  icon?: string; // ICONS key
  img?: string; // or an image (avatar)
  imgAlt?: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
};

// Floating fact card (.ph-card): white, 22px radius, soft shadow, sand icon
// circle. Position with className; never place over a face.
export function FactCard({
  icon,
  img,
  imgAlt = "",
  title,
  children,
  className = "",
}: Props) {
  return (
    <div className={`fcard${className ? ` ${className}` : ""}`}>
      {img ? (
        <Image src={img} alt={imgAlt} width={42} height={42} />
      ) : icon ? (
        <span className="ic">
          <Icon name={icon} size={22} />
        </span>
      ) : null}
      <div>
        <b>{title}</b>
        {children}
      </div>
    </div>
  );
}
