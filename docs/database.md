# Database Documentation

MongoDB database. Connection string via MONGODB_URI.

## Collections

- users - admin/editor accounts
- profiles - site profile
- projects
- skills
- experiences
- educations
- services
- testimonials
- blogposts
- resumes
- contactmessages
- analytics events
- activity logs
- subscribers (newsletter)
- settings
- github cache (optional)

## Indexes

- users: email unique
- projects: slug unique; published + publishedAt
- blogposts: slug unique; published + publishedAt; text index on title/excerpt/tags
- skills: name + category unique
- services, experience, education, testimonials: published + order
- contactmessages: createdAt
- analytics/activity: createdAt; activity also entity + entityId
- subscribers: email unique; subscribedAt
- settings/profile/resume: key unique (default "main")

## Migrations

No formal migration tool. Schemas use Mongoose with validation. Create first admin via `npm run create-admin --workspace @abhishek/api`.