export interface DocumentRow {
  id: string;
  title: string;
  content: Record<string, unknown>;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentShareRow {
  id: string;
  document_id: string;
  shared_with_email: string;
  shared_with_id: string | null;
  created_at: string;
}

export interface DocumentListItem extends DocumentRow {
  isOwner: boolean;
}
