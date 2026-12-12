# Open Source Market Application

## Architecture

For the prototype application database(s) will run on local machine via Docker. 

For developing/debugging you can run the python app "as normal" via debugger, just run the compose file firs (see [Usage](#usage)).

## Usage

### Prerequisites
- Python installed
- Docker installed

### Running the docker

Run with (from the same location as the compose file)
docker compose up -d

Shut down with (from the same location as the compose file)
docker compose down -v

### Using the database via docker

When running you can simply use the db like normal. See database-service.py for an example.
