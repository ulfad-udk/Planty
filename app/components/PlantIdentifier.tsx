'use client'

import React, { useState, useRef } from 'react'
import Image from 'next/image'

interface PlantInfo {
  name: string;
  scientificName: string;
  family: string;
  description: string;
  nativeTo: string[];
  sunlight?: string;
  watering?: string;
  soil?: string;
}

interface ErrorResponse {
  error: string;
  details?: string;
  stack?: string;
}

const cleanText = (value?: string | null) =>
  (value ?? '')
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/`/g, '')
    .trim()

export default function PlantIdentifier() {
  const [image, setImage] = useState<string | null>(null)
  const [plantInfo, setPlantInfo] = useState<PlantInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<ErrorResponse | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleImageCapture = async (file: File) => {
    setImage(URL.createObjectURL(file))
    setLoading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('image', file)
      const response = await fetch('/api/identify-plant', {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()
      if (!response.ok) {
        throw data
      }
      setPlantInfo(data)
    } catch (error) {
      console.error('Error identifying plant:', error)
      setError(error as ErrorResponse)
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleImageCapture(file)
    }
    e.target.value = ''
  }
     const details = plantInfo
    ? [
        { label: 'Scientific Name', value: cleanText(plantInfo.scientificName) },
        { label: 'Family', value: cleanText(plantInfo.family) },
        {
          label: 'Native To',
          value: Array.isArray(plantInfo.nativeTo)
            ? plantInfo.nativeTo.map((place) => cleanText(place)).filter(Boolean).join(', ')
            : cleanText(plantInfo.nativeTo as unknown as string),
        },
        { label: 'Sunlight Needs', value: cleanText(plantInfo.sunlight) },
        { label: 'Watering Needs', value: cleanText(plantInfo.watering) },
        { label: 'Soil Type', value: cleanText(plantInfo.soil) },
      ].filter((item) => item.value)
    : []

  return (
    <div className="mx-auto w-full max-w-4xl text-green-950">
      <h2 className="mb-3 text-center text-2xl font-bold text-green-900 sm:text-3xl">Plant Identifier</h2>
      <p className="mx-auto mb-6 max-w-2xl text-center text-base leading-relaxed text-gray-800">
        Upload an image or take a photo of a plant to identify it and learn more about its characteristics.
      </p>

      <div className="mx-auto mb-6 flex w-full max-w-xl flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[48px] w-full flex-1 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-900 focus:ring-offset-2"
        >
          Upload Image
        </button>
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className="min-h-[48px] w-full flex-1 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:ring-offset-2"
        >
          Take Photo
        </button>
        <input type="file" accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="hidden" />         <input type="file" accept="image/*" capture="environment" onChange={handleImageUpload} ref={cameraInputRef} className="hidden" />
      </div>

      {loading && <p className="text-center font-medium text-green-900">Identifying plant...</p>}

      {error && (
        <div className="mb-6 w-full break-words rounded-2xl bg-red-50 p-4 text-red-900 ring-1 ring-red-200">
          <p>{cleanText(error.error)}</p>
          {error.details && <p>Details: {cleanText(error.details)}</p>}
          {error.stack && (
            <details>
              <summary>Error Stack</summary>
              <pre className="whitespace-pre-wrap break-words text-xs">{error.stack}</pre>
            </details>
          )}
        </div>
      )}

      {image && (
        <div className="mb-6 w-full">
          <h3 className="mb-3 text-lg font-semibold text-green-900 sm:text-xl">Captured Image</h3>
          <div className="relative h-56 w-full overflow-hidden rounded-2xl shadow-lg ring-1 ring-green-900/10 sm:h-72">
            <Image src={image} alt="Captured plant" layout="fill" objectFit="cover" className="rounded-2xl" />
          </div>
        </div>
      )}

      {plantInfo && (
        <section className="w-full rounded-2xl bg-white p-4 text-gray-900 shadow-lg ring-1 ring-green-900/10 sm:p-6">
          <h3 className="mb-3 break-words text-2xl font-bold text-green-900">{cleanText(plantInfo.name)}</h3>
          <p className="mb-5 leading-relaxed text-gray-800">{cleanText(plantInfo.description)}</p>
          <h4 className="mb-3 text-lg font-semibold text-green-900 sm:text-xl">Plant Information</h4>
          <dl className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {details.map((item) => (
              <div key={item.label} className="rounded-xl bg-green-50 p-3 ring-1 ring-green-900/10">
                <dt className="text-sm font-semibold text-green-900">{item.label}</dt>
                <dd className="mt-1 break-words text-gray-900">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}
