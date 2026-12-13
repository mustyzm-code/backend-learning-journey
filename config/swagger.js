import swaggerJsdoc from "swagger-jsdoc";




const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Backend Learning Journey API",
            version: "1.0.0",
            description: "Öğrenci yönetim sistemi API dokümantasyonu"
        },
        security: [
            {
                bearerAuth: []
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        },
        servers: [
            {
                url: "http://localhost:3000",
                description: "Local development server"
            }
        ]
        
    },
    apis: ["./routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;