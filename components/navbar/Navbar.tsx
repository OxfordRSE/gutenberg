import { Dropdown, Tooltip } from "flowbite-react"
import Avatar from "@mui/material/Avatar"
import { MaterialCourse, Material, MaterialSection, MaterialTheme, Excludes } from "lib/material"
import { EventFull } from "lib/types"
import { signIn, signOut, useSession } from "next-auth/react"
import Link from "next/link"
import React, { useState, useRef, useEffect } from "react"
import { RxGithubLogo } from "react-icons/rx"
import { HiAtSymbol, HiCalendar, HiSearchCircle } from "react-icons/hi"
import { searchQueryState } from "components/dialogs/SearchDialog"
import { useAtom } from "jotai"
import { enableSearch } from "lib/search/enableSearch"
import NavDiagramPopover from "./NavDiagramPopover"
import ThemeCardsPopover from "./ThemeCardsPopover"
import { Divider, IconButton } from "@mui/material"
import MenuIcon from "@mui/icons-material/Menu"
import Drawer from "@mui/material/Drawer"
import CloseIcon from "@mui/icons-material/Close"
import Box from "@mui/material/Box"
import useWindowSize from "lib/hooks/useWindowSize"
import type { PageTemplate } from "lib/pageTemplate"
import { HomeBreadcrumb } from "components/navbar/HomeBreadcrumb"
import { BreadcrumbItem } from "lib/breadcrumbs"

interface Props {
  material: Material
  theme?: MaterialTheme
  course?: MaterialCourse
  section?: MaterialSection
  activeEvent: EventFull | undefined
  setShowAttribution: (show: boolean) => void
  setSidebarOpen: (open: boolean) => void
  sidebarOpen: boolean
  showAttribution: boolean
  hasAttribution?: boolean
  repoUrl?: string
  excludes?: Excludes
  pageInfo?: PageTemplate
  breadcrumbs?: BreadcrumbItem[]
}

const Navbar: React.FC<Props> = ({
  theme,
  course,
  section,
  material,
  activeEvent,
  setShowAttribution,
  setSidebarOpen,
  sidebarOpen,
  showAttribution,
  hasAttribution,
  repoUrl,
  excludes,
  pageInfo,
  breadcrumbs,
}) => {
  const [showSearch, setShowSearch] = useAtom(searchQueryState)
  const [showNavDiagram, setShowNavDiagram] = useState(false)
  const [isPopoverHovered, setIsPopoverHovered] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [itemHovered, setItemHovered] = useState("")
  const [width, setWidth] = useState<number>(0)
  const [menu, setMenu] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const windowSize = useWindowSize()
  const breakpoint = 900
  const burgerDrawerMaterialMargin = "ml-9"
  const { data: session, status } = useSession()
  const isLoggedIn = status === "authenticated"
  const ref1 = useRef<HTMLLIElement>(null)
  const ref2 = useRef<HTMLLIElement>(null)
  const ref3 = useRef<HTMLLIElement>(null)
  const enterTimer = useRef<NodeJS.Timeout | null>(null)
  const leaveTimer = useRef<NodeJS.Timeout | null>(null)

  const openAttribution = () => {
    setShowAttribution(true)
  }

  const openSearch = () => {
    setShowSearch(true)
  }

  const handleToggle = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const handleSignout = () => {
    signOut()
  }

  const handleSignin = () => {
    signIn()
  }

  useEffect(() => {
    if (isHovered || isPopoverHovered) {
      enterTimer.current = setTimeout(() => {
        setShowNavDiagram(true)
      }, 500)
    } else {
      leaveTimer.current = setTimeout(() => {
        clearTimeout(enterTimer.current as NodeJS.Timeout)
        clearTimeout(leaveTimer.current as NodeJS.Timeout)
        setShowNavDiagram(false)
      }, 500)
    }
  }, [isHovered, isPopoverHovered])

  const handleIsHovered = (hovered: string) => {
    clearTimeout(leaveTimer.current as NodeJS.Timeout)
    setItemHovered(hovered)
    setIsHovered(true)
  }

  const handleIsNotHovered = () => {
    clearTimeout(enterTimer.current as NodeJS.Timeout)
    setIsHovered(false)
  }

  const handlePopoverHovered = () => {
    clearTimeout(leaveTimer.current as NodeJS.Timeout)
    setIsPopoverHovered(true)
  }

  const handlePopoverNotHovered = () => {
    clearTimeout(enterTimer.current as NodeJS.Timeout)
    setIsPopoverHovered(false)
  }

  const toggleDrawer = (open: boolean) => {
    setDrawerOpen(open)
  }

  const truncateLabel = (label: string, maxLength = 24) => {
    if (label.length <= maxLength) return label
    return `${label.slice(0, maxLength).trimEnd()}...`
  }

  return (
    // remove width !
    <div className="z-10 flex p-2 mx-2 mt-2 mb-4 text-gray-700 border border-gray-200 rounded-lg bg-gray-50 dark:bg-gray-800 dark:border-gray-700 justify-between">
      {/* {windowSize.width} */}
      {(windowSize.width ?? 1024) >= 1024 ? (
        <nav className="w-full inline-flex" aria-label="Breadcrumb">
          <ol className="z-10 list-none inline-flex items-center space-x-1 md:space-x-3">
            {isLoggedIn && (
              <li className="inline-flex h-full items-center border-r border-gray-500 pr-2">
                <button
                  type="button"
                  aria-label="Toggle Sidebar"
                  aria-haspopup="dialog"
                  aria-expanded={sidebarOpen}
                  aria-controls="sidebar"
                  data-cy="toggle-sidebar"
                  onClick={handleToggle}
                  className="cursor-pointer text-gray-500 hover:text-gray-400"
                >
                  <HiCalendar aria-hidden="true" className="w-10 h-10" />
                </button>
              </li>
            )}
            <li className="inline-flex items-center">
              <HomeBreadcrumb pageInfo={pageInfo} />
            </li>
            {(breadcrumbs ?? []).map((crumb, index) => {
              const label = truncateLabel(crumb.label, crumb.maxLength ?? 24)
              const isLast = index === (breadcrumbs?.length ?? 0) - 1
              return (
                <li key={`${crumb.label}-${index}`} aria-current={isLast ? "page" : undefined}>
                  <div className="flex items-center">
                    <svg
                      className="w-6 h-6 text-gray-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                        clipRule="evenodd"
                      ></path>
                    </svg>
                    {crumb.href && !isLast ? (
                      <Link
                        href={crumb.href}
                        className="ml-1 text-sm font-medium text-gray-700 hover:text-gray-900 md:ml-2 dark:text-gray-400 dark:hover:text-white"
                        title={crumb.label}
                      >
                        {label}
                      </Link>
                    ) : (
                      <span
                        className="ml-1 text-sm font-medium text-gray-500 md:ml-2 dark:text-gray-400"
                        title={crumb.label}
                      >
                        {label}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
            {theme && (
              <li ref={ref1} onMouseEnter={() => handleIsHovered("theme")} onMouseLeave={handleIsNotHovered}>
                <div className="flex items-center">
                  <svg
                    className="w-6 h-6 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      className={showNavDiagram && itemHovered === "theme" ? "expanded" : "collapsed"}
                      style={{ transformOrigin: "50% 50%" }}
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                  <Link
                    href={`/material`}
                    className="ml-1 text-sm font-medium text-gray-700 hover:text-gray-900 md:ml-2 dark:text-gray-400 dark:hover:text-white"
                  >
                    Material
                  </Link>
                  {showNavDiagram && itemHovered === "theme" && (
                    <ThemeCardsPopover
                      material={material}
                      excludes={excludes}
                      onMouseEnter={handlePopoverHovered}
                      onMouseLeave={handlePopoverNotHovered}
                      target={ref1?.current || undefined}
                    />
                  )}
                </div>
              </li>
            )}
            {theme && (
              <li ref={ref2} onMouseEnter={() => handleIsHovered("course")} onMouseLeave={handleIsNotHovered}>
                <div className="flex items-center">
                  <svg
                    className="w-6 h-6 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      className={showNavDiagram && itemHovered === "course" ? "expanded" : "collapsed"}
                      style={{ transformOrigin: "50% 50%" }}
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                  <Link
                    aria-current={!course ? "page" : undefined}
                    href={`/material/${theme.repo}/${theme.id}`}
                    className="ml-1 text-sm font-medium text-gray-700 hover:text-gray-900 md:ml-2 dark:text-gray-400 dark:hover:text-white"
                  >
                    {theme.name}
                  </Link>
                  {showNavDiagram && itemHovered === "course" && (
                    <NavDiagramPopover
                      material={material}
                      theme={theme}
                      excludes={excludes}
                      target={ref2?.current || undefined}
                      onMouseEnter={handlePopoverHovered}
                      onMouseLeave={handlePopoverNotHovered}
                    />
                  )}
                </div>
              </li>
            )}{" "}
            {theme && course && (
              <li ref={ref3} onMouseEnter={() => handleIsHovered("section")} onMouseLeave={handleIsNotHovered}>
                <div className="flex items-center">
                  <svg
                    className="w-6 h-6 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      className={showNavDiagram && itemHovered === "section" ? "expanded" : "collapsed"}
                      style={{ transformOrigin: "50% 50%" }}
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                  <Link
                    aria-current={!section ? "page" : undefined}
                    href={`/material/${theme.repo}/${theme.id}/${course.id}`}
                    className="ml-1 text-sm font-medium text-gray-700 hover:text-gray-900 md:ml-2 dark:text-gray-400 dark:hover:text-white"
                  >
                    {course.name}
                  </Link>
                  {showNavDiagram && itemHovered === "section" && (
                    <NavDiagramPopover
                      material={material}
                      theme={theme}
                      course={course}
                      excludes={excludes}
                      target={ref3?.current || undefined}
                      onMouseEnter={handlePopoverHovered}
                      onMouseLeave={handlePopoverNotHovered}
                    />
                  )}
                </div>
              </li>
            )}{" "}
            {section && (
              <li aria-current="page">
                <div className="flex items-center">
                  <svg
                    className="w-6 h-6 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                  <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2 dark:text-gray-400">
                    {section.name}
                  </span>
                </div>
              </li>
            )}
          </ol>
        </nav>
      ) : (
        <div>
          <IconButton
            onClick={() => toggleDrawer(true)}
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            className="text-gray-400 ml-1"
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Drawer
            PaperProps={{
              className: "bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700",
            }}
            open={drawerOpen}
          >
            <Box sx={{ width: 250 }}>
              <IconButton onClick={() => toggleDrawer(false)} sx={{ p: 2 }}>
                <CloseIcon className="stroke-slate-400 fill-slate-400" />
              </IconButton>
              <ol className="p-5 flex flex-col gap-3">
                <li className="inline-flex items-center">
                  <HomeBreadcrumb pageInfo={pageInfo} />
                </li>
                {(breadcrumbs ?? []).map((crumb, index) => {
                  const label = truncateLabel(crumb.label, crumb.maxLength ?? 24)
                  const isLast = index === (breadcrumbs?.length ?? 0) - 1
                  return (
                    <li key={`${crumb.label}-${index}`}>
                      <div className="flex items-center">
                        {crumb.href && !isLast ? (
                          <Link
                            href={crumb.href}
                            className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                            title={crumb.label}
                          >
                            <span className={burgerDrawerMaterialMargin}>{label}</span>
                          </Link>
                        ) : (
                          <span
                            className={`${burgerDrawerMaterialMargin} text-sm font-medium text-gray-700 dark:text-gray-400`}
                            title={crumb.label}
                          >
                            {label}
                          </span>
                        )}
                      </div>
                    </li>
                  )
                })}
                {theme && (
                  <ol>
                    <li>
                      <div className="flex items-center">
                        <Link
                          href={`/material`}
                          className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="24px"
                            viewBox="0 -960 960 960"
                            className="w-4 h-4 mr-2 mb-2"
                            fill="currentColor"
                          >
                            <path d="M260-320q47 0 91.5 10.5T440-278v-394q-41-24-87-36t-93-12q-36 0-71.5 7T120-692v396q35-12 69.5-18t70.5-6Zm260 42q44-21 88.5-31.5T700-320q36 0 70.5 6t69.5 18v-396q-33-14-68.5-21t-71.5-7q-47 0-93 12t-87 36v394Zm-40 118q-48-38-104-59t-116-21q-42 0-82.5 11T100-198q-21 11-40.5-1T40-234v-482q0-11 5.5-21T62-752q46-24 96-36t102-12q58 0 113.5 15T480-740q51-30 106.5-45T700-800q52 0 102 12t96 36q11 5 16.5 15t5.5 21v482q0 23-19.5 35t-40.5 1q-37-20-77.5-31T700-240q-60 0-116 21t-104 59ZM280-494Z" />
                          </svg>
                          <span className="pb-2">Material</span>
                        </Link>
                      </div>
                    </li>
                    <li>
                      <Divider variant="fullWidth" className="dark:bg-slate-400" />
                    </li>
                  </ol>
                )}
                {theme && (
                  <li ref={ref2} onMouseEnter={() => handleIsHovered("course")} onMouseLeave={handleIsNotHovered}>
                    <div className="flex items-center">
                      <Link
                        aria-current={!course ? "page" : undefined}
                        href={`/material/${theme.repo}/${theme.id}`}
                        className={`${burgerDrawerMaterialMargin} text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white`}
                      >
                        {theme.name}
                      </Link>
                    </div>
                  </li>
                )}{" "}
                {theme && course && (
                  <li>
                    <div className="flex items-center">
                      <Link
                        aria-current={!section ? "page" : undefined}
                        href={`/material/${theme.repo}/${theme.id}/${course.id}`}
                        className={`${burgerDrawerMaterialMargin} text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white`}
                      >
                        {course.name}
                      </Link>
                    </div>
                  </li>
                )}{" "}
                {section && (
                  <li aria-current="page">
                    <div className="flex items-center">
                      <span
                        className={`${burgerDrawerMaterialMargin} text-sm font-medium text-gray-700 dark:text-gray-400 `}
                      >
                        {section.name}
                      </span>
                    </div>
                  </li>
                )}
              </ol>
            </Box>
          </Drawer>
        </div>
      )}
      <ul aria-label="Page tools" className="gap-2 relative flex list-none items-center">
        {theme && course && section && (
          <li className="inline-flex">
            <Link
              passHref={true}
              href={`${repoUrl}/edit/main/${theme.id}/${course.id}/${section.id}.md`}
              className="text-gray-700 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              <Tooltip content="Edit Source">
                <RxGithubLogo
                  role="img"
                  aria-label="Edit Source"
                  className="m-0 pointer-events-auto cursor-pointer w-8 h-8 text-gray-500 hover:text-gray-400"
                />
              </Tooltip>
            </Link>
          </li>
        )}
        {enableSearch() && isLoggedIn && (
          <li>
            <Tooltip content="Search Material">
              <button
                aria-label="Search Material"
                onClick={openSearch}
                style={{
                  appearance: "none",
                  display: "flex",
                }}
              >
                <HiSearchCircle
                  style={{ verticalAlign: "bottom'" }}
                  className="pointer-events-auto cursor-pointer w-10 h-10 text-gray-500 hover:text-gray-400"
                />
              </button>
            </Tooltip>
          </li>
        )}

        <li>
          <Dropdown
            label={
              <span className="inline-flex items-center text-gray-700 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white w-10 h-10">
                {session ? (
                  <Avatar
                    src={session.user?.image ? session.user?.image : undefined}
                    sx={{ width: 32, height: 32 }}
                    data-cy={`avatar-${session.user?.email}`}
                    aria-label={session.user?.name || "Account details"}
                  />
                ) : (
                  <Avatar sx={{ width: 32, height: 32 }} data-cy={`avatar-not-signed-in`} aria-label="Sign in" />
                )}
              </span>
            }
            arrowIcon={false}
            inline={true}
            className="z-[60]"
          >
            {session ? (
              <Dropdown.Header>
                <span className="block text-sm">{session.user?.name}</span>
                <span className="block truncate text-sm font-medium">{session.user?.email}</span>
              </Dropdown.Header>
            ) : (
              <Dropdown.Header>
                <>
                  <div className="w-24 text-sm">Not signed in</div>
                </>
              </Dropdown.Header>
            )}

            {session ? (
              <>
                <Dropdown.Item as={Link} href="/profile">
                  Profile
                </Dropdown.Item>
                <Dropdown.Item onClick={handleSignout}>Sign out</Dropdown.Item>
              </>
            ) : (
              <Dropdown.Item onClick={handleSignin}>Sign in</Dropdown.Item>
            )}
          </Dropdown>
        </li>
        {hasAttribution && (
          <li className="h-full border-l border-gray-500 ps-1 flex items-center">
            <Tooltip content="Licensing and Attribution">
              <button
                aria-label="Licensing and Attribution"
                onClick={openAttribution}
                style={{
                  appearance: "none",
                  display: "flex",
                }}
              >
                <HiAtSymbol className="pointer-events-auto cursor-pointer w-10 h-10 text-gray-500 hover:text-gray-400" />
              </button>
            </Tooltip>
          </li>
        )}
      </ul>
    </div>
  )
}

export default Navbar
