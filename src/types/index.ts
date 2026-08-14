export interface User {
  _id: string;
  username: string;
  email: string;
  fullName: string;
  bio: string;
  profilePicture: string;
  followers: string[];
  following: string[];
  posts: string[];
  createdAt?: string;
}

export interface Post {
  _id: string;
  user: User;
  caption: string;
  image: string;
  likes: string[];
  comments: string[];
  createdAt: string;
}

export interface Comment {
  _id: string;
  user: User;
  post: string;
  text: string;
  createdAt: string;
}
