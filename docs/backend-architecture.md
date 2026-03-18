# Backend Architecture

The backend follows a **layered architecture** to ensure separation of concerns and maintainable application structure.

## Layers

### Controller

Responsible for handling HTTP requests and returning responses.

Controllers validate incoming input and delegate business logic to the service layer.

### Service

Contains the core business logic of the application.

Services coordinate domain operations and orchestrate calls to repositories and supporting utilities.

### Repository

Responsible for database interaction.

Repositories encapsulate data access logic and isolate persistence details from business logic.

### Models

Define the domain entities used across the application.

Models represent the structure of core system data such as users and credentials.
