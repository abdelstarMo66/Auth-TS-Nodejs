import type { Query } from "mongoose";

interface PaginationResult {
    currentPage: number;
    limit: number;
    numbersOfPages: number;
    totalResults: number;
    nextPage?: number;
    previousPage?: number;
}

export class ApiFeatures<T> {
    public mongooseQuery: Query<T[], T>;
    public queryString: Record<string, any>;
    public paginationResult?: PaginationResult;

    constructor(mongooseQuery: Query<T[], T>, queryString: Record<string, any>) {
        this.mongooseQuery = mongooseQuery;
        this.queryString = queryString;
    }

    paginate(countDocs: number): this {
        const page = +this.queryString["page"] || 1;
        const limit = +this.queryString["limit"] || 20;
        const skip = (page - 1) * limit;
        const endIndex = page * limit;

        const pagination: PaginationResult = {
            currentPage: page,
            limit,
            numbersOfPages: Math.ceil(countDocs / limit),
            totalResults: countDocs,
        };

        if (endIndex < countDocs) {
            pagination.nextPage = page + 1;
        }
        if (skip > 0) {
            pagination.previousPage = page - 1;
        }

        this.mongooseQuery = this.mongooseQuery.limit(limit).skip(skip);
        this.paginationResult = pagination;

        return this;
    }

    sort(): this {
        if (this.queryString["sort"]) {
            const sortBy = this.queryString["sort"].split(",").join(" ");
            this.mongooseQuery = this.mongooseQuery.sort(sortBy);
        } else {
            this.mongooseQuery = this.mongooseQuery.sort("-createdAt");
        }
        return this;
    }

    filter(): this {
        const queryStringObj = { ...this.queryString };
        const excludesFields = ["page", "limit", "sort", "fields", "keyword"];
        excludesFields.forEach((field) => delete queryStringObj[field]);

        let queryStr = JSON.stringify(queryStringObj);
        queryStr = queryStr.replace(
            /\b(gte|gt|lte|lt)\b/g,
            (match) => `$${match}`
        );

        this.mongooseQuery = this.mongooseQuery.find(JSON.parse(queryStr));

        return this;
    }

    fields(): this {
        if (this.queryString["fields"]) {
            const fields = this.queryString["fields"].split(",").join(" ");
            this.mongooseQuery = this.mongooseQuery.select(fields);
        } else {
            this.mongooseQuery = this.mongooseQuery.select("-__v");
        }
        return this;
    }
}