import React, { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { useSession } from "next-auth/react"
import { basePath } from "lib/basePath"
import { Tooltip, Button } from "flowbite-react"
import { MdEdit, MdOutlineCheckBoxOutlineBlank, MdOutlineCheckBox } from "react-icons/md"
import { ProblemUpdate } from "lib/types"
import useProblem from "lib/hooks/useProblem"
import putProblem from "lib/actions/putProblem"
import { useSWRConfig } from "swr"
import ProblemSubmitModal from "components/dialogs/ProblemSubmitModal"

interface ChallengeProps {
  content: React.ReactNode
  title: string
  id: string
  section: string
}

const Challenge: React.FC<ChallengeProps> = ({ content, title, id, section }) => {
  const { data: session } = useSession()
  const { problem, mutate } = useProblem(section, id)
  const stringifyProblem = JSON.stringify(problem)
  const { mutate: mutateGlobal } = useSWRConfig()

  const [showModal, setShowModal] = useState(false)
  const noProblem = !problem || typeof problem === "string"
  const defaultProblem = useMemo(
    () => ({
      tag: id,
      complete: false,
      difficulty: 5,
      notes: "",
      solution: "",
      section,
    }),
    [id, section]
  )

  const { reset } = useForm<ProblemUpdate>({ defaultValues: defaultProblem })

  const problemApi = async (p: ProblemUpdate) => {
    const payload: ProblemUpdate = {
      ...p,
      difficulty: typeof p.difficulty === "string" ? parseInt(p.difficulty, 10) : p.difficulty,
      complete: !!p.complete,
    }
    const data = await putProblem(section, id, payload)
    if (data.problem) {
      mutate(data.problem)
      mutateGlobal(
        (key) => typeof key === "string" && key.startsWith(`${basePath}/api/event/`) && key.endsWith("/problems")
      )
    }
    return data
  }

  const onSubmit = (p: ProblemUpdate) => {
    const payload: ProblemUpdate = {
      ...p,
      complete: !!p.complete,
      difficulty: typeof p.difficulty === "string" ? parseInt(p.difficulty, 10) : p.difficulty,
    }
    problemApi(payload)
    setShowModal(false)
  }

  const handleClickComplete = async (complete: boolean) => {
    const newComplete = !complete
    let base: ProblemUpdate

    if (noProblem) {
      base = { ...defaultProblem, complete: newComplete }
    } else {
      base = { ...(problem as ProblemUpdate), complete: newComplete }
    }

    await problemApi(base)

    // only open modal when marking complete
    if (newComplete) {
      setShowModal(true)
    }
  }

  useEffect(() => {
    if (problem) {
      if (noProblem) {
        reset(defaultProblem)
      } else {
        reset(problem)
      }
    }
  }, [stringifyProblem, defaultProblem, problem, noProblem, reset])

  let headerColor = "bg-slate-700 dark:bg-slate-300"
  if (problem && typeof problem !== "string" && problem.complete) {
    headerColor = "bg-green-600 dark:bg-green-400"
  }
  let isComplete = false
  if (problem && typeof problem !== "string") {
    isComplete = problem.complete
  }

  // IMPORTANT: force-remount the modal's RHF instance when the completion state (or id) changes
  const modalKey = `${id}-${isComplete ? "1" : "0"}`

  return (
    <div id={id} className="border border-gray-200 rounded-lg bg-slate-50 dark:bg-slate-800 dark:border-gray-700 mb-4">
      <div className={`flex items-center justify-between rounded-t-lg ${headerColor} pl-1 `}>
        <h3 className="w-full mx-2 my-0 text-slate-100 dark:text-black">{title}</h3>
        {session && (
          <>
            <div className="flex items-center space-x-2 mr-2">
              <Tooltip content={isComplete ? "Mark as incomplete" : "Mark as complete"} placement="bottom">
                <Button
                  data-cy="challenge-complete-toggle"
                  className="bg-slate-50 dark:bg-slate-800"
                  size="xxs"
                  pill
                  onClick={() => handleClickComplete(isComplete)}
                >
                  {isComplete ? (
                    <MdOutlineCheckBox className="h-4 w-4 text-black dark:text-white" />
                  ) : (
                    <MdOutlineCheckBoxOutlineBlank className="h-4 w-4 text-black dark:text-white" />
                  )}
                </Button>
              </Tooltip>
              {!noProblem && (
                <Tooltip content={"Edit feedback"} placement="bottom">
                  <Button
                    data-cy="challenge-edit-open"
                    className="mr-2 bg-slate-50 dark:bg-slate-800"
                    size="xxs"
                    pill
                    onClick={() => setShowModal(true)}
                  >
                    <MdEdit className="h-4 w-4 text-black dark:text-white" />
                  </Button>
                </Tooltip>
              )}
            </div>
            <ProblemSubmitModal
              show={showModal}
              onClose={() => setShowModal(false)}
              defaultValues={(problem && typeof problem !== "string" ? problem : defaultProblem) as ProblemUpdate}
              onSubmit={onSubmit}
            />
          </>
        )}
      </div>
      <div className="mx-2 pb-2">{content}</div>
    </div>
  )
}

export default Challenge
