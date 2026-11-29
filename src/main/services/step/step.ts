import { StepPartType } from '../../../shared/types'
import { SpecificationRecord } from '../../shared/types/excel.types'
import Dictionary from '../dict/dict.service'

type StepPartMap = {
  [StepPartType.Dev]: 'devs'
  [StepPartType.Place]: 'places'
  [StepPartType.Fastener]: 'fasteners'
  [StepPartType.Washer]: 'washers'
}

type IInstallStep = {
  [K in StepPartMap[StepPartType]]: Map<number, SpecificationRecord>
} & {
  isFixationUsed: boolean
  fixationInfo: number
}

export class InstallStep implements IInstallStep {
  public devs: Map<number, SpecificationRecord>
  public places: Map<number, SpecificationRecord>
  public fasteners: Map<number, SpecificationRecord>
  public washers: Map<number, SpecificationRecord>
  public isFixationUsed: boolean
  public fixationInfo: number

  constructor() {
    this.devs = new Map()
    this.places = new Map()
    this.fasteners = new Map()
    this.washers = new Map()
    this.isFixationUsed = false
    this.fixationInfo = 0
  }

  public addPart = (part: SpecificationRecord, type: StepPartType = StepPartType.Dev): void => {
    if (this.isKeyExists(part.rowNumber)) {
      return
    }
    switch (type) {
      case StepPartType.Dev:
        this.devs.set(part.rowNumber, part)
        break

      case StepPartType.Place:
        this.places.set(part.rowNumber, part)
        break

      case StepPartType.Fastener:
        this.fasteners.set(part.rowNumber, part)
        break

      case StepPartType.Washer:
        this.washers.set(part.rowNumber, part)
        break

      default:
        break
    }

    console.log('InstallStep2: ', this)
  }

  public removePartByPosition = (position: number): void => {
    Object.keys(this).forEach((key) => {
      if (this[key] instanceof Map) {
        this[key].delete(position)
      }
    })
  }

  public setUsedQuantityByPosition = (usedQuantity: number, position: number): void => {
    if (this.isKeyExists(position)) {
      console.log(`Part with position: ${position} not exists`)

      return
    }
    Object.keys(this).forEach((key) => {
      if (this[key] instanceof Map) {
        const updatedPart: SpecificationRecord = this[key].get(position)
        updatedPart.usedQuantity = usedQuantity
        this[key].set(position, updatedPart)
      }
    })
  }

  public setIsFixationUsed = (param: boolean): void => {
    this.isFixationUsed = param
  }

  public toString = (): string => {
    const ACTION = 'УСТАНОВИТЬ'
    const ACTION_POSTFIX = 'СОГЛ. ЧЕРТ.'
    let actionStr: string = `${ACTION} ${this.partsToStr(this.devs, StepPartType.Dev)}`

    let placeStr: string | null = null
    const PLACE = 'НА'
    if (this.places.size > 0) {
      placeStr = `${PLACE} ${this.partsToStr(this.places, StepPartType.Place)}`
    }
    if (placeStr) {
      actionStr = actionStr.concat(' ', placeStr, ' ', ACTION_POSTFIX)
    } else {
      actionStr = actionStr.concat(' ', ACTION_POSTFIX)
    }

    let fastenStr: string | null = null
    const FASTEN = 'КРЕПИТЬ'
    if (this.fasteners.size > 0) {
      fastenStr = `${FASTEN} ${this.partsToStr(this.fasteners, StepPartType.Fastener)}`
    }
    if (fastenStr) {
      actionStr = actionStr.concat(', ', fastenStr)
    }

    let layStr: string | null = null
    const LAY = 'ПРОЛОЖИТЬ'
    if (this.washers.size > 0) {
      layStr = `${LAY} ${this.partsToStr(this.washers, StepPartType.Washer)}`
    }
    if (layStr) {
      actionStr = actionStr.concat(', ', layStr)
    }

    const FIXATION = `СТОПОРИТЬ СОГЛ. П.${this.fixationInfo} ТТ ЧЕРТ. и ТИ`
    if (this.isFixationUsed) {
      actionStr = actionStr.concat(', ', FIXATION)
    }

    return actionStr.toUpperCase()
  }

  private partsToStr = (
    parts: Map<number, SpecificationRecord>,
    partsType: StepPartType
  ): string => {
    const mapByName: Map<string, number[]> = this.convertMap(parts)

    let result: string = ''
    const POSITION_PREFIX = 'ПОЗ.'
    mapByName.forEach((v, k) => {
      if (result != '') {
        result = result.concat(', ')
      }
      const isPlural = v.length > 1 || v[0] > 1
      result = result.concat(Dictionary.getValue(k, partsType, isPlural))
      result = result.concat(' ', POSITION_PREFIX)
      result = result.concat(' ', v.join(', '))
    })

    return result
  }

  private convertMap = (parts: Map<number, SpecificationRecord>): Map<string, number[]> => {
    const DEFAULT_NAME = 'ДЕТАЛЬ'
    const mapByName: Map<string, number[]> = new Map()
    parts.forEach((v) => {
      const key = v.name ? String(v.name).split(' ', 1).toString() : DEFAULT_NAME
      let entry: number[] | undefined
      if (mapByName.has(key)) {
        entry = mapByName.get(key)
      }
      if (!entry) {
        entry = []
      }
      entry.push(Number(v.position))

      mapByName.set(String(v.name), entry)
    })
    return mapByName
  }

  private isKeyExists = (key: number): boolean => {
    let result = false
    Object.keys(this).forEach((k) => {
      if (this[k] instanceof Map && this[k].has(key)) {
        result = true
      }
    })
    return result
  }
}
