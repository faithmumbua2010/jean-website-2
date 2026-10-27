import { Moon, Sun } from "lucide-react"
import { useEffect, useState } from "react"

import { Switch } from "@/components/ui/switch"

const storageKey = "theme"

function getInitialTheme() {
  const savedTheme = localStorage.getItem(storageKey)

  if (savedTheme === "dark") return true
  if (savedTheme === "light") return false

  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark)
    localStorage.setItem(storageKey, isDark ? "dark" : "light")
  }, [isDark])

  return (
    <Switch
      aria-label="Toggle dark mode"
      checked={isDark}
      onCheckedChange={setIsDark}
    >
      {isDark ? (
        <Moon aria-hidden="true" className="size-3 text-foreground" />
      ) : (
        <Sun aria-hidden="true" className="size-3 text-primary" />
      )}
    </Switch>
  )
}
