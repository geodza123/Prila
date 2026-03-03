import React, { createContext, ReactNode, useCallback, useContext, useRef } from 'react'
import { View } from 'react-native'

export interface ElementRect {
    x: number
    y: number
    width: number
    height: number
    pageX: number
    pageY: number
}

interface TourMeasurementsContextType {
    registerRef: (name: string, ref: View | null) => void
    measure: (name: string) => Promise<ElementRect | null>
}

const TourMeasurementsContext = createContext<TourMeasurementsContextType>({
    registerRef: () => { },
    measure: async () => null,
})

export function TourMeasurementsProvider({ children }: { children: ReactNode }) {
    // Хранилище живых ref-ов на View-элементы
    const refs = useRef<Record<string, View>>({})

    const registerRef = useCallback((name: string, ref: View | null) => {
        if (ref) {
            refs.current[name] = ref
        } else {
            delete refs.current[name]
        }
    }, [])

    const measure = useCallback((name: string): Promise<ElementRect | null> => {
        return new Promise((resolve) => {
            const ref = refs.current[name]
            if (!ref) { resolve(null); return }
            // measure возвращает координаты относительно ЭКРАНА (pageX, pageY)
            ref.measure((x, y, width, height, pageX, pageY) => {
                resolve({ x, y, width, height, pageX, pageY })
            })
        })
    }, [])

    return (
        <TourMeasurementsContext.Provider value={{ registerRef, measure }}>
            {children}
        </TourMeasurementsContext.Provider>
    )
}

export function useTourMeasurements() {
    return useContext(TourMeasurementsContext)
}
