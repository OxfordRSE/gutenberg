import useSWR, { Fetcher, useSWRConfig } from "swr"
import type { SectionProblemsResponse } from "pages/api/problems/[sectionTag]"
import type { Problem } from "lib/types"
import { basePath } from "lib/basePath"
import { useSession } from "next-auth/react"

const sectionProblemsFetcher: Fetcher<SectionProblemsResponse, [string, string]> = ([url]) =>
  fetch(url).then((r) => r.json())

const useProblem = (
  sectionId: string,
  problemTag: string
): { problem: Problem | undefined; error: string; isLoading: boolean; mutate: (problem: Problem) => void } => {
  const { data: session } = useSession()
  const userEmail = session?.user?.email
  const key: [string, string] | null = userEmail
    ? [`${basePath}/api/problems/${encodeURIComponent(sectionId)}`, userEmail]
    : null
  const { data, isLoading, error } = useSWR(key, sectionProblemsFetcher)
  const { mutate } = useSWRConfig()
  const errorString = error ?? data?.error
  const problem = data?.problems?.find((saved) => saved.tag === problemTag)
  const mutateProblem = (updated: Problem) => {
    if (!key) return
    return mutate<SectionProblemsResponse>(key, (current) => ({
      problems: [...(current?.problems ?? []).filter((saved) => saved.tag !== updated.tag), updated],
    }))
  }
  return { problem, error: errorString, isLoading, mutate: mutateProblem }
}

export default useProblem
