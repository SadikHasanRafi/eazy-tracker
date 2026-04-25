export interface Todo {
  _id: string;
  text: string;
  done: boolean;
  order: number;
}

export interface Week {
  _id: string;
  title: string;
  days: string;
  order: number;
  todos: Todo[];
}

export interface Phase {
  _id: string;
  title: string;
  color: string;
  order: number;
  weeks: Week[];
  createdAt: string;
  updatedAt: string;
}
