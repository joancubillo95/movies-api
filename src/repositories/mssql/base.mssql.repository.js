export class BaseMssqlRepository {
    constructor(database, errorMapper) {
        /**@type {MssqlDatabase} */
        this.database = database
        /**@type {MssqlErrorMapper} */
        this.errorMapper = errorMapper
    }
}