/*
 * Adapted from ShitUI "animated-tab" (https://shitui.in), (c) Swapnil Kalambe (ShitUI).
 * ShitUI is licensed MIT + Commons Clause + Attribution; the attribution
 * "UI: ShitUI" linking to https://shitui.in is shown in the panel footer.
 * Changes: wrapped base-ui Tabs for real tab semantics (role=tablist/tab/tabpanel,
 * aria-selected, arrow-key navigation); kept the sliding motion indicator;
 * replaced the glass pill/shadow with panel tokens; reduced motion honoured.
 */
import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import { MotionConfig, motion } from 'motion/react'
import { createContext, useContext, useId, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const TabsContext = createContext<{ value: unknown; id: string }>({ value: undefined, id: '' })

export function Tabs({ className, value, defaultValue, onValueChange, ...props }: ComponentProps<typeof BaseTabs.Root>) {
  const [inner, setInner] = useState<unknown>(defaultValue)
  const id = useId()
  const current = value !== undefined ? value : inner
  return (
    <MotionConfig reducedMotion="user">
      <TabsContext.Provider value={{ value: current, id }}>
        <BaseTabs.Root
          className={cn('flex flex-col gap-4', className)}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(v, details) => {
            setInner(v)
            onValueChange?.(v, details)
          }}
          {...props}
        />
      </TabsContext.Provider>
    </MotionConfig>
  )
}

export function TabsList({ className, ...props }: ComponentProps<typeof BaseTabs.List>) {
  return <BaseTabs.List className={cn('relative flex gap-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] border-b border-border', className)} {...props} />
}

export function TabsTab({ className, children, value, ...props }: ComponentProps<typeof BaseTabs.Tab>) {
  const ctx = useContext(TabsContext)
  const active = ctx.value === value
  return (
    <BaseTabs.Tab
      value={value}
      className={cn(
        'relative min-h-11 shrink-0 px-4 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground data-[active]:text-primary lg:min-h-10',
        className,
      )}
      {...props}
    >
      {children}
      {active && (
        <motion.span
          layoutId={`${ctx.id}-indicator`}
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-px h-0.5 bg-primary"
          transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.9 }}
        />
      )}
    </BaseTabs.Tab>
  )
}

export function TabsPanel({ className, ...props }: ComponentProps<typeof BaseTabs.Panel>) {
  return <BaseTabs.Panel className={cn('outline-offset-4', className)} {...props} />
}
