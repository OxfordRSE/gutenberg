import Tab from "@mui/material/Tab"
import Tabs from "@mui/material/Tabs"
import { Children, isValidElement, useId, useState, type ReactElement, type ReactNode } from "react"

type Props = {
  children?: ReactNode
  title?: string
}

export function CalloutTab({ children }: Props) {
  return <>{children}</>
}

function isCalloutTab(child: ReactNode): child is ReactElement<Props> {
  return isValidElement(child) && child.type === CalloutTab
}

export default function TabbedCallout({ children, title }: Props) {
  const id = useId()
  const [selectedTab, setSelectedTab] = useState(0)
  const items = Children.toArray(children).filter((child) => typeof child !== "string" || child.trim() !== "")
  if (items.length === 0 || !items.every(isCalloutTab)) {
    return <>{children}</>
  }

  const activeTab = Math.min(selectedTab, items.length - 1)

  return (
    <div className="my-4">
      <Tabs
        aria-label={title?.trim() || "Tabbed content"}
        variant="scrollable"
        selectionFollowsFocus
        value={activeTab}
        onChange={(_, index: number) => setSelectedTab(index)}
      >
        {items.map((tab, index) => (
          <Tab
            key={tab.key}
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            label={tab.props.title?.trim() || `Tab ${index + 1}`}
            sx={{ textTransform: "none" }}
          />
        ))}
      </Tabs>
      {items.map((tab, index) => (
        <div
          key={tab.key}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={activeTab !== index}
          tabIndex={0}
        >
          {tab.props.children}
        </div>
      ))}
    </div>
  )
}
