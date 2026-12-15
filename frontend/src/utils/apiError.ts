/**
 * User-facing (Spanish) message for a failed API call. A fetch `TypeError` means the server could not be
 * reached.
 */
export function errorMessage(cause: unknown, fallback: string) {
    if (cause instanceof TypeError) return 'No se ha podido conectar con el servidor. Compruebe que el servidor está en funcionamiento.'
    return cause instanceof Error && cause.message ? cause.message : fallback
}
