# TODO — Multi-Society Cooperative Management System

Build order for the application described in `pre-tables/`.
Stack: **PostgreSQL → Express (`app-cos-back`) → React (`app-cos-front`)**, JavaScript only (no TypeScript), raw CSS (`index.css`, `App.css`), mobile-responsive web.

# IMPORTANT: Don't write any new css, if actually require find similar one, if not found then add to index.css or App.css


STATUS: pending
1. Lets understand the project goals first-
its build for multiple co-operative socities (as short cos) with their multiple branches, manage members money deposit, loans, collections, profit sharing transactions
also their employees and thier salaries, documnets, daily expenses and more. it's a complete package for co-operative societies.

2. the app is build with Postgresql database, node js (express js) api, and reactjs front end.

3. here is the complete folder structures
- folder 1: "pre-tables" contains rough ideas of tables
- fodler 2: "db-tables" contains actual tables with columns and data types in sql format
- folder 3: "app-cos-back" is the backend folder containing node js (express js) api
- folder 4: "app-cos-front" is the front end folder containing reactjs app, the app is build with raw css for styling


4. lets talk in detail "app-cos-back" this is my current work, i want to improve as production level, ensure all the tables intregrations properly done, all apis and their working as expected, also add authentication and authorization for different roles (admin, user, manager, etc), and more.

5. now talk about "app-cos-front", its developed for another project, now it require to update accoding to the requirements of this API and db-tables, everything in "app-cos-front" need to connect with this API and db-tables, so need to update "app-cos-front" accoding to the requirements of this API and db-tables.


6. build all the transactional forms, reports (master records, list view), urls, hooks in "app-cos-front" with all feature mentioned in db-tables, 