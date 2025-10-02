import { Todo } from './Todo';

export class TodoModel {
  constructor(public raw: Todo) {}

  get isOverdue(): boolean {
    if (!this.raw.dueDate) return false;
    const due = new Date(this.raw.dueDate);
    return !isNaN(due.getTime()) && due < new Date();
  }

  get displayTitle(): string {
    if (typeof this.raw.completed === 'boolean' && this.raw.completed) {
      return `[Done] ${this.raw.title}`;
    }
    return this.raw.title || '';
  }

  // Add more domain logic as needed
}
