export class AppError extends Error {
    constructor(
        public readonly code:
            | 'IMPORT_UNSUPPORTED_FILE'
            | 'IMPORT_READ_FAILED'
            | 'PARSE_TEXT_EMPTY'
            | 'PARSE_STRUCTURED_FAILED'
            | 'DB_WRITE_FAILED'
            | 'SEARCH_INDEX_MISSING'
            | 'PRIVACY_DELETE_FAILED'
            | 'SETTINGS_INVALID_VALUE',
        message: string,
    ) {
        super(message);
        this.name = 'AppError';
    }
}
