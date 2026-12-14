import type { NextApiRequest, NextApiResponse } from "next"
import type { Problem } from "lib/types"
import prisma from "lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]"

export type SectionProblemsResponse = {
  problems?: Problem[]
  error?: string
}

const SectionProblems = async (req: NextApiRequest, res: NextApiResponse<SectionProblemsResponse>) => {
  res.setHeader("Cache-Control", "private, no-store")

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET")
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }

  const section = req.query.sectionTag
  if (typeof section !== "string" || !section) {
    return res.status(400).json({ error: "Invalid section tag" })
  }

  const session = await getServerSession(req, res, authOptions)
  const userEmail = session?.user?.email
  if (!userEmail) {
    return res.status(401).json({ error: "Not logged in" })
  }

  const problems = await prisma.problem.findMany({ where: { userEmail, section } })
  return res.status(200).json({ problems })
}

export default SectionProblems
