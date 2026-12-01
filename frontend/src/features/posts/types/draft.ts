import type { CreatePostFormValues } from './index';

export interface PostDraft {
  version: 1;
  form: CreatePostFormValues;
  files: File[];
}
