import React, { useEffect, useEffectEvent, useRef } from "react"
import { Material } from "lib/material"
import type { EventFull } from "lib/types"
import EventSwitcher from "./EventSwitcher"
import { Fetcher } from "swr"
import EventView from "./EventView"
import CourseView from "./CourseView"
import { MdKeyboardArrowLeft } from "react-icons/md"
import type { PageTemplate } from "lib/pageTemplate"
import useLearningContext from "lib/hooks/useLearningContext"

type SidebarProps = {
  material: Material
  activeEvent: EventFull | undefined
  sidebarOpen: boolean
  handleClose: () => void
  pageInfo: PageTemplate
}

const fetcher: Fetcher<EventFull[], string> = (url) => fetch(url).then((r) => r.json())

const MySidebar: React.FC<SidebarProps> = ({ material, activeEvent, sidebarOpen, handleClose, pageInfo }) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const sidebarRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [learningContext] = useLearningContext()

  const closeFromSidebar = () => {
    dialogRef.current?.close()
    handleClose()
  }

  const closeOnOutsideFocus = useEffectEvent((event: FocusEvent) => {
    const { target } = event
    if (
      target instanceof HTMLElement &&
      target.getAttribute("aria-controls") !== "sidebar" &&
      !dialogRef.current?.contains(target)
    ) {
      handleClose()
    }
  })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!sidebarOpen || !dialog) return

    dialog.show()
    closeButtonRef.current?.focus()

    // Close the drawer when focus moves to the page so it cannot obscure the focused element.
    const onFocus = (event: FocusEvent) => closeOnOutsideFocus(event)
    document.addEventListener("focusin", onFocus)
    return () => {
      document.removeEventListener("focusin", onFocus)
      dialog.close()
    }
  }, [sidebarOpen])

  useEffect(() => {
    if (!sidebarOpen) return
    const componentId = "sidebar" // Unique identifier for this component

    const sidebarElement = sidebarRef.current

    const saveScrollPosition = () => {
      localStorage.setItem(`scrollPosition_${componentId}`, sidebarElement?.scrollTop.toString() || "0")
    }

    const loadScrollPosition = () => {
      const scrollPosition = localStorage.getItem(`scrollPosition_${componentId}`)
      if (scrollPosition && sidebarElement) {
        sidebarElement.scrollTo(0, parseInt(scrollPosition))
      }
    }

    // Save scroll position when the component is unmounted
    window.addEventListener("beforeunload", saveScrollPosition)

    // Load scroll position when the component is mounted
    loadScrollPosition()

    return () => {
      // Clean up the event listener when the component is unmounted
      window.removeEventListener("beforeunload", saveScrollPosition)
    }
  }, [sidebarOpen])

  return (
    <dialog
      id="sidebar"
      ref={dialogRef}
      aria-label="Learning sidebar"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault()
          closeFromSidebar()
        }
      }}
      className="pointer-events-auto fixed bottom-0 left-0 top-15 right-auto m-0 w-96 max-w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50 pl-2 text-gray-700 dark:border-gray-700 dark:bg-gray-800"
    >
      {sidebarOpen && (
        <div ref={sidebarRef} className="p-1 overflow-y-auto h-full">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeFromSidebar}
            aria-label="Close sidebar"
            data-cy="close-sidebar"
            className="absolute top-3 right-1 z-50 text-gray-500 hover:text-gray-400 opacity-50 w-10 h-10"
          >
            <MdKeyboardArrowLeft aria-hidden="true" className="w-full h-full" />
          </button>
          <EventSwitcher pageInfo={pageInfo} />

          {learningContext?.type === "event" && activeEvent ? (
            <EventView material={material} event={activeEvent} />
          ) : learningContext?.type === "course" ? (
            <CourseView material={material} externalId={learningContext.externalId} />
          ) : (
            <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">No active learning context</div>
          )}
        </div>
      )}
    </dialog>
  )
}

export default MySidebar
