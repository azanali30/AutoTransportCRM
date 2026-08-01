import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            {/* Left arm of X — cyan */}
            <path
                d="M4 6 L20 24 L4 42"
                stroke="#00AEEF"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
            {/* Right arm of X — dark (top-right to bottom-right diagonal) */}
            <path
                d="M44 6 L20 24 L44 42"
                stroke="#1a2b4a"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
            {/* Road dashes on left arm */}
            <line x1="8"  y1="11" x2="11" y2="15" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 3" />
            <line x1="14" y1="19" x2="17" y2="23" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 3" />
        </svg>
    );
}
