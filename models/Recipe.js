// models/Recipe.js
export class Recipe {
  constructor({
    id = null,
    title = "",
    description = "",
    difficulty = "easy", // exemple
    // ...ajoute les champs de ta BD Martha
  } = {}) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.difficulty = difficulty;
  }

  // Adaptation depuis Martha -> app
  static fromApi(row) {
    return new Recipe({
      id: row.id,
      title: row.title,
      description: row.description,
      difficulty: row.difficulty,
    });
  }

  // Adaptation app -> Martha (statement params)
  toApi() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      difficulty: this.difficulty,
    };
  }
}
