CREATE TABLE courses (id TEXT PRIMARY KEY NOT NULL, owner_id TEXT NOT NULL, title TEXT NOT NULL, invite TEXT NOT NULL UNIQUE);
--> statement-breakpoint
CREATE TABLE members (course_id TEXT NOT NULL REFERENCES courses(id), user_id TEXT NOT NULL, PRIMARY KEY(course_id,user_id));
--> statement-breakpoint
CREATE TABLE sources (id TEXT PRIMARY KEY NOT NULL, course_id TEXT NOT NULL REFERENCES courses(id), data TEXT NOT NULL, updated_at TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX sources_by_course ON sources(course_id,updated_at);
--> statement-breakpoint
CREATE TABLE bookmarks (id TEXT NOT NULL, user_id TEXT NOT NULL, course_id TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(id,user_id));
--> statement-breakpoint
CREATE TABLE gaps (course_id TEXT NOT NULL REFERENCES courses(id), topic TEXT NOT NULL, example TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 1, published_source TEXT, PRIMARY KEY(course_id,topic));
