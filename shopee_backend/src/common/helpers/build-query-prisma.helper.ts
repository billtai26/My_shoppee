export interface PaginationQuery {
  page?: number | string
  limit?: number | string
  keyword?: string
  searchFields?: string[]
  [key: string]: any
}

export const buildQueryPrismaHelper = (query: PaginationQuery) => {
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.max(1, Number(query.limit) || 10)
  const skip = (page - 1) * limit

  const whereKeyWord: any = {}

  if (query.keyword && query.searchFields && query.searchFields.length > 0) {
    whereKeyWord.OR = query.searchFields.map((field) => ({
      [field]: {
        contains: query.keyword,
      },
    }))
  }

  return { skip, take: limit, page, limit, whereKeyWord }
}
