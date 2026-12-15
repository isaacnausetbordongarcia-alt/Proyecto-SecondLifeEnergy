import type { Question } from '../../questions/types/question'

export type ThreadStatus = 'open' | 'answered' | 'closed'

export interface ForumThread extends Question {
    categoryName?: string
}
