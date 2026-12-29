export class CategoryRepository {
    constructor(category) {
        this.category = category
    }

    async create(payload) {
        return this.category.create(payload)
    }

    async getAll(filter) {
        return this.category.find(filter)
    }

    async findById(filter) {
        return this.category.findOne(filter)
    }

    async update(filter, updates, options = {}) {
        return this.category.findOneAndUpdate(filter, updates, options)
    }

    async delete(filter) {
        return this.category.findOneAndDelete(filter)
    }

    async exists(filter) {
        return this.category.exists(filter)
    }
}
