/**
 * Clean vector illustration showing FoodCircle's end-to-end food rescue flow.
 */
export default function RedistributionIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 560 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of FoodCircle connecting food donors to nearby community receivers through location matching and priority allocation"
      className={`w-full h-auto ${className}`.trim()}
    >
      <rect width="560" height="360" rx="24" fill="#FFFDF2" />
      <circle cx="95" cy="70" r="46" fill="#E8F5D9" />
      <circle cx="475" cy="295" r="54" fill="#E8F5D9" />

      {/* Connecting route paths */}
      <path
        d="M165 135 C225 135, 225 180, 260 180"
        stroke="#22C55E"
        strokeWidth="3"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      <path
        d="M300 180 C340 180, 345 110, 395 110"
        stroke="#166534"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M300 180 C340 180, 345 250, 395 250"
        stroke="#22C55E"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Donor Card */}
      <g>
        <rect x="36" y="75" width="136" height="122" rx="18" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
        <rect x="52" y="92" width="40" height="40" rx="12" fill="#F0FDF4" />
        <path
          d="M64 114C64 106 72 102 80 102C80 110 76 118 68 118C66 118 64 116 64 114Z"
          fill="#166534"
        />
        <rect x="52" y="144" width="96" height="10" rx="5" fill="#1F2937" />
        <rect x="52" y="162" width="76" height="8" rx="4" fill="#9CA3AF" />
        <rect x="52" y="177" width="60" height="8" rx="4" fill="#22C55E" />
      </g>

      {/* Center Matching Hub */}
      <g>
        <circle cx="280" cy="180" r="46" fill="#166534" />
        <circle cx="280" cy="180" r="36" fill="#22C55E" fillOpacity="0.22" />
        <path
          d="M280 160C271.716 160 265 166.716 265 175C265 186.25 280 201 280 201C280 201 295 186.25 295 175C295 166.716 288.284 160 280 160Z"
          fill="#FFFFFF"
        />
        <circle cx="280" cy="175" r="5" fill="#166534" />
        <rect x="224" y="238" width="112" height="24" rx="12" fill="#FFFFFF" stroke="#22C55E" />
        <rect x="242" y="247" width="76" height="6" rx="3" fill="#166534" />
      </g>

      {/* Receiver Card 1 (Primary Match) */}
      <g>
        <rect x="392" y="56" width="134" height="104" rx="18" fill="#FFFFFF" stroke="#22C55E" strokeWidth="1.5" />
        <rect x="408" y="72" width="32" height="32" rx="10" fill="#F0FDF4" />
        <circle cx="424" cy="88" r="8" fill="#22C55E" />
        <path d="M420 88L423 91L429 85" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="450" y="77" width="58" height="8" rx="4" fill="#15803D" />
        <rect x="408" y="116" width="96" height="9" rx="4.5" fill="#18352A" />
        <rect x="408" y="133" width="72" height="8" rx="4" fill="#9CA3AF" />
      </g>

      {/* Receiver Card 2 (Split Quantity) */}
      <g>
        <rect x="392" y="198" width="134" height="104" rx="18" fill="#FFFFFF" stroke="#E5E7EB" />
        <rect x="408" y="214" width="32" height="32" rx="10" fill="#FFF5CC" />
        <circle cx="424" cy="230" r="7" fill="#15803D" />
        <rect x="450" y="219" width="52" height="8" rx="4" fill="#22C55E" fillOpacity="0.4" />
        <rect x="408" y="258" width="94" height="9" rx="4.5" fill="#1F2937" />
        <rect x="408" y="275" width="68" height="8" rx="4" fill="#9CA3AF" />
      </g>

      {/* Bottom status pill */}
      <rect x="36" y="282" width="168" height="32" rx="16" fill="#FFFFFF" stroke="#E5E7EB" />
      <circle cx="56" cy="298" r="6" fill="#22C55E" />
      <rect x="70" y="294" width="114" height="8" rx="4" fill="#166534" fillOpacity="0.8" />
    </svg>
  )
}
