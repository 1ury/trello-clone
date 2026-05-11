export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Card {
  _id: string;
  title: string;
  description?: string;
  position: number;
  labels: string[];
  dueDate?: string;
  createdAt: string;
}

export interface Column {
  _id: string;
  title: string;
  position: number;
  cards: Card[];
  createdAt: string;
}

export interface Board {
  _id: string;
  title: string;
  description?: string;
  background: string;
  owner: User | string;
  members: (User | string)[];
  columns: Column[];
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BoardSummary {
  _id: string;
  title: string;
  description?: string;
  background: string;
  owner: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export const LABEL_COLORS: Record<string, string> = {
  red: '#eb5a46',
  orange: '#ff9f1a',
  yellow: '#f2d600',
  green: '#61bd4f',
  blue: '#0079bf',
  purple: '#c377e0',
  pink: '#ff78cb',
  sky: '#00c2e0',
  lime: '#51e898',
  black: '#344563',
};

export const BOARD_BACKGROUNDS = [
  '#0079BF', '#D29034', '#519839', '#B04632', '#89609E',
  '#CD5A91', '#4BBF6B', '#00AECC', '#838C91',
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
];
