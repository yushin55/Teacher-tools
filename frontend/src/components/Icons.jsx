// 공통 아이콘 (선 아이콘, currentColor)

function Icon({ size = 20, strokeWidth = 2, children, ...rest }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);

export const ArrowRightIcon = (p) => (
  <Icon strokeWidth={1.8} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);

export const ChevronLeftIcon = (p) => (
  <Icon size={18} {...p}>
    <path d="m15 6-6 6 6 6" />
  </Icon>
);

export const ChevronRightIcon = (p) => (
  <Icon size={18} {...p}>
    <path d="m9 6 6 6-6 6" />
  </Icon>
);

export const ArrowUpIcon = (p) => (
  <Icon size={18} {...p}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </Icon>
);

export const BookmarkIcon = (p) => (
  <Icon size={18} strokeWidth={1.8} {...p}>
    <path d="M6 4h12v16l-6-4-6 4z" />
  </Icon>
);
