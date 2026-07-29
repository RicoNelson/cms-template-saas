import * as React from "react"

const MOBILE_BREAKPOINT = 768

// ponytail: stock shadcn CLI output used useState+useEffect with a setState
// call in the effect body, which trips react-hooks/set-state-in-effect under
// this repo's eslint-plugin-react-hooks version. useSyncExternalStore is
// React's built-in for subscribing to external browser APIs like matchMedia,
// so it replaces the pattern instead of suppressing the rule.
function subscribe(callback: () => void) {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}

function getSnapshot() {
  return window.innerWidth < MOBILE_BREAKPOINT
}

function getServerSnapshot() {
  return false
}

export function useIsMobile() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
