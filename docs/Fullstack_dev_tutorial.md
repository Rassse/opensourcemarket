# Frontend
Use frontend instructions
## TODO
- Move user data to database instead of hardcoded in front

# Database
Run docker compose up -d
(If you already have old run docker compose down -v to remote stale volumes)
## TODO
- Create other region init.sql scripts

# Backend
Run python app.py while docker in running. Ensure that the depedencies are running (see requirement.txt)
## TODO
- Move / create rest of the functions in the database-service.py (currently unused)¨
- Python doesn't support - use _ instead in filenames.

# Together
The frontend (react?) calls the rest endpoint in the backend. More endpoints will need to be created in the backend. 
The backend fectches data from the database (see app.py)
