import { config } from 'dotenv'
import cors from 'cors'
import express from 'express'
import Anthropic from '@anthropic-ai/sdk'

config({ path: '.env.local' })

const PORT = Number(process.env.SERVER_PORT ?? 8787)
const MODEL = process.env.CLAUDE_MODEL ?? 'claude-sonnet-5'

const apiKey = process.env.ANTHROPIC_API_KEY

if (!apiKey) {
  console.error('Missing ANTHROPIC_API_KEY. Add it to .env.local before starting the server.')
  process.exit(1)
}

const anthropic = new Anthropic({ apiKey })

const app = express()
app.use(cors())
app.use(express.json())

interface PlanFormInput {
  weeks: number
  goal: string
  intensity: 'low' | 'moderate' | 'high'
  workoutsPerWeek: number
}

const isValidInput = (body: unknown): body is PlanFormInput => {
  if (typeof body !== 'object' || body === null) {
    return false
  }

  const b = body as Record<string, unknown>
  return (
    typeof b.weeks === 'number' &&
    b.weeks > 0 &&
    b.weeks <= 52 &&
    typeof b.goal === 'string' &&
    b.goal.trim().length > 0 &&
    (b.intensity === 'low' || b.intensity === 'moderate' || b.intensity === 'high') &&
    typeof b.workoutsPerWeek === 'number' &&
    b.workoutsPerWeek > 0 &&
    b.workoutsPerWeek <= 14
  )
}

const generatePlanTool: Anthropic.Tool = {
  name: 'generate_workout_plan',
  description: 'Return a structured training plan broken down by week and day.',
  input_schema: {
    type: 'object',
    properties: {
      name: { type: 'string', description: 'Short name for the plan' },
      workouts: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            week: { type: 'integer' },
            day: { type: 'integer' },
            name: { type: 'string' },
            duration: { type: 'integer', description: 'Minutes' },
            intensity: { type: 'string', enum: ['low', 'moderate', 'high'] },
          },
          required: ['week', 'day', 'name', 'duration', 'intensity'],
        },
      },
    },
    required: ['name', 'workouts'],
  },
}

app.post('/api/generate-plan', async (req, res) => {
  if (!isValidInput(req.body)) {
    res.status(400).json({ error: 'Invalid plan request' })
    return
  }

  const { weeks, goal, intensity, workoutsPerWeek } = req.body

  try {
    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 4096,
      tools: [generatePlanTool],
      tool_choice: { type: 'tool', name: 'generate_workout_plan' },
      messages: [
        {
          role: 'user',
          content: `Create a ${weeks}-week training plan with ${workoutsPerWeek} workouts per week. Goal: ${goal}. Overall intensity: ${intensity}. Vary workout names and durations sensibly across the plan.`,
        },
      ],
    })

    const toolUse = message.content.find(
      (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use',
    )

    if (!toolUse) {
      res.status(502).json({ error: 'Claude did not return a structured plan' })
      return
    }

    const result = toolUse.input as {
      name: string
      workouts: Array<{
        week: number
        day: number
        name: string
        duration: number
        intensity: 'low' | 'moderate' | 'high'
      }>
    }

    const plan = {
      id: crypto.randomUUID(),
      name: result.name,
      duration: weeks,
      goal,
      intensity,
      createdAt: new Date().toISOString(),
      workouts: result.workouts.map((w) => ({
        id: crypto.randomUUID(),
        week: w.week,
        day: w.day,
        name: w.name,
        duration: w.duration,
        intensity: w.intensity,
        completed: false,
      })),
    }

    res.json(plan)
  } catch (error) {
    console.error('Plan generation failed:', error)
    res.status(502).json({ error: 'Plan generation failed' })
  }
})

app.listen(PORT, () => {
  console.log(`Claude proxy server listening on http://localhost:${PORT}`)
})
