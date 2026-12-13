import type { PhoneCountry } from "../_lib/phone-mask"

export function CountryFlag({ country }: { country: PhoneCountry }) {
  return (
    <svg
      viewBox="0 0 30 20"
      className="h-3.5 w-5 shrink-0 overflow-hidden rounded-sm"
      aria-hidden="true"
      focusable="false"
    >
      {country === "BR" ? (
        <>
          <path fill="#009b3a" d="M0 0h30v20H0z" />
          <path fill="#ffdf00" d="m15 2 12 8-12 8L3 10z" />
          <circle cx="15" cy="10" r="5" fill="#002776" />
          <path
            d="M10.2 8.7c3.4-.4 6.8.7 9.5 2.7"
            fill="none"
            stroke="#fff"
            strokeWidth="1"
          />
        </>
      ) : (
        <>
          <path fill="#aa151b" d="M0 0h30v20H0z" />
          <path fill="#f1bf00" d="M0 5h30v10H0z" />
          <path fill="#aa151b" d="M8 8h5v4a2.5 2.5 0 0 1-5 0z" />
          <path fill="#f1bf00" d="M8 6h5v1H8zM9 9h1v2H9zM11 11h1v2h-1z" />
          <path fill="#fff" d="M6 8h1v5H6zM14 8h1v5h-1zM11 9h1v1h-1z" />
        </>
      )}
    </svg>
  )
}
