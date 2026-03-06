const express = require("express")
const mongoose = require("mongoose")
const {
  DATABASE_HOST,
  DATABASE_NAME,
  DATABASE_PORT,
  WEATHER_API_URI,
  WEATHER_API_KEY,
} = process.env

const { Schema } = mongoose

mongoose.connect(`mongodb://${DATABASE_HOST}:${DATABASE_PORT}/${DATABASE_NAME}`)

const server = express()

const tempSchema = new Schema(
  {
    value: Number,
    city: String,
    weather: String,
    weather_description: String,
  },
  {
    timestamps: true,
  },
)

const Temp = mongoose.model("Temp", tempSchema)

async function fetchWeather(cityName) {
  let temperature

  try {
    const resp = await fetch(
      `${WEATHER_API_URI}?q=${cityName}&appid=${WEATHER_API_KEY}$units=metrics`,
    )
    const data = await resp.json()
    temperature = data
  } catch (e) {
    console.log(e)
  }
  finally{
    return temperature
  }
}

server.get("/dashboard", async (req, res) => {
  // Quety the last temperature in the database
  let last = await Temp.find().slice("Temp", -1)
  if (last.length == 1){
    res.json(last)
  }
  // if no temp was found, query the temperatures in the weather API
  console.log(fetchWeather("Managua"))
  const {main:{temp}, name, weather} = await fetchWeather("Managua")
  // then store the temperature in the database and return that info
  last = {value:temp, city:name, weather:weather[0].main, weather_description:weather[0].description}
  await Temp.create(last)
    // if there is a temp make sure it is as old as 15 minutes
    // if it is older, re-query the temperature in the weather API
    // then return the value

    res.json(last)
})

server.listen(9000, () => {
  console.log("Server listening in port 9000")
})
