import { MaterialCourse, Material, MaterialSection, MaterialTheme } from "lib/material"
import { EventFull } from "lib/types"
import { NextPage } from "next"
import React, { useEffect, useState } from "react"
import { HiAtSymbol, HiCalendar } from "react-icons/hi"
import AttributionDialog from "./dialogs/AttributionDialog"
import Sidebar from "./sidebar/Sidebar"
import { SearchDialog, searchQueryState } from "components/dialogs/SearchDialog"
import { useAtom } from "jotai"
import { DeleteEventModal, deleteEventModalState } from "components/dialogs/DeleteEventModal"
import { DuplicateEventModal, duplicateEventModalState } from "components/dialogs/DuplicateEventModal"
import { LinkedSection, SectionLink } from "./ui/LinkedSection"
import { Stack } from "@mui/material"
import useWindowSize from "lib/hooks/useWindowSize"
import DeleteUserOnEventModal, { deleteUserOnEventModalState } from "./dialogs/DeleteUserOnEventModal"
import TableOfContents from "./content/TableOfContents"
import { useSession } from "next-auth/react"
import type { PageTemplate } from "lib/pageTemplate"

interface Props {
  material: Material
  theme?: MaterialTheme
  course?: MaterialCourse
  section?: MaterialSection
  activeEvent: EventFull | undefined
  showAttribution: boolean
  setShowAttribution: (show: boolean) => void
  hasAttribution?: boolean
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  sectionLinks?: SectionLink[]
  pageInfo: PageTemplate
}

const Overlay: NextPage<Props> = ({
  material,
  theme,
  course,
  section,
  activeEvent,
  showAttribution,
  setShowAttribution,
  hasAttribution,
  sidebarOpen,
  setSidebarOpen,
  sectionLinks,
  pageInfo,
}: Props) => {
  const [showSearch, setShowSearch] = useAtom(searchQueryState)
  const [showTopButtons, setShowTopButtons] = useState(false)
  const [showDeleteEventModal, setShowDeleteEventModal] = useAtom(deleteEventModalState)
  const [showDuplicateEventModal, setShowDuplicateEventModal] = useAtom(duplicateEventModalState)
  const [showDeleteUserOnEventModal, setShowDeleteUserOnEventModal] = useAtom(deleteUserOnEventModalState)
  const windowSize = useWindowSize()
  const { data: session, status } = useSession()
  const isLoggedIn = status === "authenticated"
  // remove duplicate links in case activeevent includes the same section as dependsOn, reverse so AE comes first
  sectionLinks = sectionLinks
    ?.filter((item, index, array) => array.findIndex((other) => other.url === item.url) === index)
    .reverse()

  useEffect(() => {
    const handleScroll = () => {
      const scrollThreshold = 200 // Adjust this value to your desired threshold
      const shouldFix = window.scrollY > scrollThreshold
      setShowTopButtons(shouldFix)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const openAttribution = () => setShowAttribution(true)
  const closeAttribution = () => setShowAttribution(false)

  const closeSearch = () => {
    setShowSearch(false)
  }

  const closeDeleteEvent = () => {
    setShowDeleteEventModal(false)
  }

  const closeDeleteUserOnEvent = () => {
    setShowDeleteUserOnEventModal(false)
  }
  const closeDuplicateEvent = () => {
    setShowDuplicateEventModal(false)
  }

  const handleClose = () => {
    setSidebarOpen(false)
  }

  const handleToggle = () => {
    setSidebarOpen(!sidebarOpen)
  }
  const sectionTitle = section ? section.name : ""
  // Resolve relative images against a fixed directory (theme dir for a course index, course dir for a
  // section) rather than the page URL, which differs between course, section and /diagram pages
  const attributionBase = theme && `/material/${theme.repo}/${theme.id}/${section && course ? `${course.id}/` : ""}`
  const attribution = (section ? section.attribution : course ? course.attribution : []).map((citation) =>
    attributionBase && citation.image && !/^([a-z][a-z0-9+.-]*:|\/)/i.test(citation.image)
      ? { ...citation, image: new URL(citation.image, `http://x${attributionBase}`).pathname }
      : citation
  )

  return (
    <div className="z-10 pointer-events-none fixed top-0 container mx-auto">
      <div className="pointer-events-none h-screen w-full flex-col content-between">
        {isLoggedIn && showTopButtons && (
          <button
            type="button"
            aria-label="Toggle Sidebar"
            aria-haspopup="dialog"
            aria-expanded={sidebarOpen}
            aria-controls="sidebar"
            onClick={handleToggle}
            className="pointer-events-auto absolute top-0 left-0 cursor-pointer opacity-50 text-gray-600 hover:text-gray-500"
          >
            <HiCalendar aria-hidden="true" className="w-12 h-12" />
          </button>
        )}
        {hasAttribution && showTopButtons && (
          <HiAtSymbol
            onClick={openAttribution}
            className="pointer-events-auto absolute top-0 right-0 cursor-pointer w-12 h-12 text-gray-600 hover:text-gray-500 opacity-50"
          />
        )}
        <>
          <Stack direction="column" className="absolute bottom-20 left-0 ">
            {sectionLinks &&
              sectionLinks
                .filter((link) => link.direction === "prev")
                .map((link) => <LinkedSection key={link.url} {...link} />)}
          </Stack>
          <Stack direction="column" className="absolute bottom-20 right-0 ">
            {sectionLinks &&
              sectionLinks
                .filter((link) => link.direction === "next")
                .map((link) => <LinkedSection key={link.url} {...link} />)}
          </Stack>
          {section && <TableOfContents markdown={section.markdown} tocTitle={sectionTitle} />}
        </>
        {hasAttribution && (
          <AttributionDialog citations={attribution} isOpen={showAttribution} onClose={closeAttribution} />
        )}
        <SearchDialog onClose={closeSearch} />
        <DeleteEventModal onClose={closeDeleteEvent} />
        <DeleteUserOnEventModal onClose={closeDeleteUserOnEvent} />
        <DuplicateEventModal onClose={closeDuplicateEvent} />
        <Sidebar
          material={material}
          activeEvent={activeEvent}
          sidebarOpen={sidebarOpen}
          handleClose={handleClose}
          pageInfo={pageInfo}
        />
      </div>
    </div>
  )
}

export default Overlay
