/*
 * Adapted from ShitUI "liquid-tooltip" (https://shitui.in), (c) Swapnil Kalambe (ShitUI).
 * ShitUI is licensed MIT + Commons Clause + Attribution; the attribution
 * "UI: ShitUI" linking to https://shitui.in is shown in the panel footer.
 * Changes: built on base-ui Tooltip (hover AND keyboard focus, aria-describedby,
 * positioning); kept the spring pop-in; dropped rotation, mono font and
 * custom portal/position code; panel tokens; reduced motion honoured.
 */
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { MotionConfig, motion } from 'motion/react'
import type { ReactElement } from 'react'

/** Keyboard- and hover-accessible tooltip. `children` must be a single focusable element. */
export function Tooltip({ text, children }: { text: string; children: ReactElement }) {
  return (
    <BaseTooltip.Provider>
      <BaseTooltip.Root>
        <BaseTooltip.Trigger render={children} />
        <BaseTooltip.Portal>
          <BaseTooltip.Positioner sideOffset={6}>
            <MotionConfig reducedMotion="user">
              <BaseTooltip.Popup
                render={
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  />
                }
                className="z-50 rounded-lg bg-foreground px-2.5 py-1.5 text-xs text-background"
              >
                {text}
              </BaseTooltip.Popup>
            </MotionConfig>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      </BaseTooltip.Root>
    </BaseTooltip.Provider>
  )
}
