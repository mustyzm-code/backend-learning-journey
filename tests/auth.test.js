import request from "supertest";
import app from "../app.js";

describe("POST /register", () => {

    test("Yeni kullanıcı başarıyla kaydedilmeli", async () => {

        const response = await request(app)
            .post("/register")
            .send({
                username: "testuser",
                password: "123456"
            });

        expect(response.statusCode).toBe(201);

        expect(response.headers["content-type"]).toMatch(/json/);

        expect(response.body.message).toBe("Registration successful");

    });

    test("Eksik bilgilerle kayıt yapılmamalı", async () => {
        const response = await request(app)
        .post("/register")
        .send({
            username: "testus"
        })
        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Please fill all the blanks");

    })

    test("Aynı kullanıcı kayıt yapmamalı", async () => {
        const response = await request(app)
        .post("/register")
        .send({
            username: "admin",
            password: "admin123"
        })
        expect(response.statusCode).toBe(409)
    })
});