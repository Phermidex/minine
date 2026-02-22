import type { SVGProps } from "react";

export function AppLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 28.9 28.9"
      {...props}
    >
      <g transform="translate(0, 4.35)">
        <path
          fill="hsl(var(--primary))"
          d="M28.3,3.1c-0.3-1.2-1.3-2.2-2.5-2.5C23.6,0,14.5,0,14.5,0S5.3,0,3.1,0.6C1.9,0.9,0.9,1.9,0.6,3.1 C0,5.3,0,10.1,0,10.1s0,4.8,0.6,7c0.3,1.2,1.3,2.2,2.5,2.5C5.3,20.2,14.5,20.2,14.5,20.2s9.2,0,11.4-0.6 c1.2-0.3,2.2-1.3,2.5-2.5c0.6-2.2,0.6-7,0.6-7S28.9,5.3,28.3,3.1z"
        ></path>
        <polygon fill="#FFFFFF" points="11.5,14.5 19.1,10.1 11.5,5.7"></polygon>
      </g>
    </svg>
  );
}
