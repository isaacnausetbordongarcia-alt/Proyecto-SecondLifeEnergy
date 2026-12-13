import type { Question } from '../../questions/types/question'

/** Estados de una pregunta del foro tal y como los devuelve la API. */
export type ThreadStatus = 'open' | 'answered' | 'closed'

/** Pregunta del foro con el nombre de su categoría ya resuelto, lista para mostrar. */
export interface ForumThread extends Question {
    categoryName?: string
}
