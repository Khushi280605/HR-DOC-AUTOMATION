import { NextRequest, NextResponse } from 'next/server'
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
} from 'docx'
import puppeteer from 'puppeteer-core'
import { connectDB } from '@/lib/mongodb'
import { DocLog } from '@/lib/models/DocLog'
import { Settings } from '@/lib/models/Settings'

const fmt = (n: number) => Number(n).toLocaleString('en-IN')
const today = () =>
  new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
const year = () => new Date().getFullYear().toString()

// ── border helpers ────────────────────────────────────────────────────────────
const noBorder = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
}
const allNoBorder = { borders: noBorder }

// ── text helpers ──────────────────────────────────────────────────────────────
const r = (
  text: string,
  opts: Partial<{
    bold: boolean
    color: string
    size: number
    italics: boolean
    allCaps: boolean
  }> = {},
) => new TextRun({ text, font: 'Calibri', size: 24, ...opts })

const p = (
  runs: TextRun[],
  spacing = 160,
  align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT,
) =>
  new Paragraph({
    alignment: align,
    spacing: { after: spacing },
    children: runs,
  })

const gap = (size = 160) =>
  new Paragraph({ spacing: { after: size }, children: [] })

// ── table cell helpers ────────────────────────────────────────────────────────
const cell = (
  text: string,
  opts: {
    bold?: boolean
    color?: string
    bg?: string
    size?: number
    align?: (typeof AlignmentType)[keyof typeof AlignmentType]
    italic?: boolean
  } = {},
) =>
  new TableCell({
    shading: opts.bg
      ? { fill: opts.bg, type: ShadingType.CLEAR, color: 'auto' }
      : undefined,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      left: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
      right: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
    },
    margins: { top: 100, bottom: 100, left: 160, right: 160 },
    children: [
      new Paragraph({
        alignment: opts.align ?? AlignmentType.LEFT,
        children: [
          new TextRun({
            text,
            font: 'Calibri',
            size: opts.size ?? 22,
            bold: opts.bold ?? false,
            color: opts.color ?? '1E293B',
            italics: opts.italic ?? false,
          }),
        ],
      }),
    ],
  })

// Header cell — dark indigo background
const hCell = (text: string) =>
  cell(text, { bold: true, color: 'FFFFFF', bg: '3730A3', size: 22 })

// Label cell — light indigo tint
const lCell = (text: string) =>
  cell(text, { bold: true, color: '3730A3', bg: 'EEF2FF', size: 22 })

// Value cell — white
const vCell = (text: string) =>
  cell(text, { color: '1E293B', bg: 'FFFFFF', size: 22 })

// Alternating row value cell
const aCell = (text: string) =>
  cell(text, { color: '1E293B', bg: 'F8FAFC', size: 22 })

// ── header banner (colored top block) ────────────────────────────────────────
const headerBanner = (co: any, accentColor: string) =>
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: noBorder.top,
      bottom: noBorder.bottom,
      left: noBorder.left,
      right: noBorder.right,
      insideHorizontal: noBorder.top,
      insideVertical: noBorder.top,
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: {
              fill: accentColor,
              type: ShadingType.CLEAR,
              color: 'auto',
            },
            borders: noBorder,
            margins: { top: 240, bottom: 240, left: 300, right: 300 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: co.name,
                    font: 'Calibri',
                    size: 52,
                    bold: true,
                    color: 'FFFFFF',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 0 },
                children: [
                  new TextRun({
                    text: `${co.email}  ·  ${co.phone}  ·  ${co.address}`,
                    font: 'Calibri',
                    size: 18,
                    color: 'C7D2FE',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  })

// ── thin accent divider ───────────────────────────────────────────────────────
const accentBar = (color: string) =>
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: noBorder.top,
      bottom: noBorder.bottom,
      left: noBorder.left,
      right: noBorder.right,
      insideHorizontal: noBorder.top,
      insideVertical: noBorder.top,
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: color, type: ShadingType.CLEAR, color: 'auto' },
            borders: noBorder,
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
            children: [
              new Paragraph({
                spacing: { after: 0 },
                children: [new TextRun({ text: ' ', size: 8 })],
              }),
            ],
          }),
        ],
      }),
    ],
  })

// ── section heading with left accent bar ─────────────────────────────────────
const section = (text: string, color = '4F46E5') =>
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: noBorder.top,
      bottom: noBorder.bottom,
      left: noBorder.left,
      right: noBorder.right,
      insideHorizontal: noBorder.top,
      insideVertical: noBorder.top,
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 160, type: WidthType.DXA },
            shading: { fill: color, type: ShadingType.CLEAR, color: 'auto' },
            borders: noBorder,
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
            children: [
              new Paragraph({
                spacing: { after: 0 },
                children: [new TextRun({ text: ' ' })],
              }),
            ],
          }),
          new TableCell({
            shading: { fill: 'EEF2FF', type: ShadingType.CLEAR, color: 'auto' },
            borders: noBorder,
            margins: { top: 100, bottom: 100, left: 200, right: 200 },
            children: [
              new Paragraph({
                spacing: { after: 0 },
                children: [
                  new TextRun({
                    text: text.toUpperCase(),
                    font: 'Calibri',
                    size: 22,
                    bold: true,
                    color: color,
                    allCaps: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  })

// ── signature block ───────────────────────────────────────────────────────────
const sigBlock = (
  left: { title: string; name: string },
  right: { title: string; name: string },
) =>
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: noBorder.top,
      bottom: noBorder.bottom,
      left: noBorder.left,
      right: noBorder.right,
      insideHorizontal: noBorder.top,
      insideVertical: noBorder.top,
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: noBorder,
            margins: { top: 0, bottom: 0, left: 0, right: 200 },
            children: [
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                borders: {
                  top: noBorder.top,
                  bottom: noBorder.bottom,
                  left: noBorder.left,
                  right: noBorder.right,
                  insideHorizontal: noBorder.top,
                  insideVertical: noBorder.top,
                },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        shading: {
                          fill: 'F1F5F9',
                          type: ShadingType.CLEAR,
                          color: 'auto',
                        },
                        borders: {
                          top: noBorder.top,
                          bottom: {
                            style: BorderStyle.SINGLE,
                            size: 4,
                            color: '4F46E5',
                          },
                          left: noBorder.left,
                          right: noBorder.right,
                        },
                        margins: {
                          top: 160,
                          bottom: 160,
                          left: 200,
                          right: 200,
                        },
                        children: [
                          new Paragraph({
                            spacing: { after: 40 },
                            children: [
                              new TextRun({
                                text: left.title,
                                font: 'Calibri',
                                size: 22,
                                bold: true,
                                color: '1E293B',
                              }),
                            ],
                          }),
                          new Paragraph({
                            spacing: { after: 0 },
                            children: [
                              new TextRun({
                                text: left.name,
                                font: 'Calibri',
                                size: 20,
                                color: '64748B',
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: noBorder,
            margins: { top: 0, bottom: 0, left: 200, right: 0 },
            children: [
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                borders: {
                  top: noBorder.top,
                  bottom: noBorder.bottom,
                  left: noBorder.left,
                  right: noBorder.right,
                  insideHorizontal: noBorder.top,
                  insideVertical: noBorder.top,
                },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        shading: {
                          fill: 'F1F5F9',
                          type: ShadingType.CLEAR,
                          color: 'auto',
                        },
                        borders: {
                          top: noBorder.top,
                          bottom: {
                            style: BorderStyle.SINGLE,
                            size: 4,
                            color: '4F46E5',
                          },
                          left: noBorder.left,
                          right: noBorder.right,
                        },
                        margins: {
                          top: 160,
                          bottom: 160,
                          left: 200,
                          right: 200,
                        },
                        children: [
                          new Paragraph({
                            spacing: { after: 40 },
                            children: [
                              new TextRun({
                                text: right.title,
                                font: 'Calibri',
                                size: 22,
                                bold: true,
                                color: '1E293B',
                              }),
                            ],
                          }),
                          new Paragraph({
                            spacing: { after: 0 },
                            children: [
                              new TextRun({
                                text: right.name,
                                font: 'Calibri',
                                size: 20,
                                color: '64748B',
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  })

// ── footer strip ──────────────────────────────────────────────────────────────
const footer = (text: string, color: string) =>
  new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: noBorder.top,
      bottom: noBorder.bottom,
      left: noBorder.left,
      right: noBorder.right,
      insideHorizontal: noBorder.top,
      insideVertical: noBorder.top,
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: color, type: ShadingType.CLEAR, color: 'auto' },
            borders: noBorder,
            margins: { top: 120, bottom: 120, left: 300, right: 300 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 0 },
                children: [
                  new TextRun({
                    text,
                    font: 'Calibri',
                    size: 18,
                    color: 'FFFFFF',
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  })

// ═════════════════════════════════════════════════════════════════════════════
// DOCUMENT MAKERS
// ═════════════════════════════════════════════════════════════════════════════

function makeOfferLetter(emp: any, co: any) {
  return new Document({
    sections: [
      {
        properties: {
          page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } },
        },
        children: [
          headerBanner(co, '3730A3'),
          accentBar('818CF8'),
          gap(240),

          // Doc title block
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: noBorder.top,
              bottom: noBorder.bottom,
              left: noBorder.left,
              right: noBorder.right,
              insideHorizontal: noBorder.top,
              insideVertical: noBorder.top,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    borders: noBorder,
                    children: [
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: 'OFFER LETTER',
                            font: 'Calibri',
                            size: 44,
                            bold: true,
                            color: '1E293B',
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: `Ref: OL-${emp.employee_id}-${year()}  ·  Date: ${today()}`,
                            font: 'Calibri',
                            size: 20,
                            color: '64748B',
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    borders: noBorder,
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: 'CONFIDENTIAL',
                            font: 'Calibri',
                            size: 18,
                            bold: true,
                            color: 'DC2626',
                            allCaps: true,
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: 'Please do not circulate',
                            font: 'Calibri',
                            size: 18,
                            color: '94A3B8',
                            italics: true,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          gap(200),

          p(
            [r('Dear '), r(emp.name, { bold: true, color: '3730A3' }), r(',')],
            120,
          ),
          p(
            [
              r('We are delighted to extend this offer for the position of '),
              r(emp.designation, { bold: true }),
              r(' in the '),
              r(emp.department, { bold: true }),
              r(' department at '),
              r(co.name, { bold: true }),
              r(
                '. We believe your expertise will be a tremendous asset to our team.',
              ),
            ],
            240,
          ),

          section('Offer Details'),
          gap(80),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [hCell('Detail'), hCell('Information')],
              }),
              new TableRow({
                children: [lCell('Position'), vCell(emp.designation)],
              }),
              new TableRow({
                children: [lCell('Department'), aCell(emp.department)],
              }),
              new TableRow({
                children: [lCell('Date of Joining'), vCell(emp.joining_date)],
              }),
              new TableRow({
                children: [
                  lCell('Monthly CTC'),
                  aCell(`Rs. ${fmt(emp.salary)}`),
                ],
              }),
              new TableRow({
                children: [
                  lCell('Annual CTC'),
                  vCell(`Rs. ${fmt(emp.salary * 12)}`),
                ],
              }),
              new TableRow({
                children: [lCell('Reporting Manager'), aCell(emp.manager)],
              }),
              new TableRow({
                children: [lCell('Work Location'), vCell(co.address)],
              }),
            ],
          }),
          gap(240),

          section('Terms & Conditions'),
          gap(80),
          p(
            [
              r('1.  ', { bold: true, color: '3730A3' }),
              r(
                'This offer is subject to successful completion of background verification and document checks.',
              ),
            ],
            80,
          ),
          p(
            [
              r('2.  ', { bold: true, color: '3730A3' }),
              r(
                'Your probation period will be 3 months from the date of joining.',
              ),
            ],
            80,
          ),
          p(
            [
              r('3.  ', { bold: true, color: '3730A3' }),
              r(
                'Please sign and return a copy of this letter as your formal acceptance within 7 days.',
              ),
            ],
            200,
          ),

          p(
            [
              r('We look forward to welcoming you to the '),
              r(co.name, { bold: true }),
              r(' family!'),
            ],
            320,
          ),

          sigBlock(
            {
              title: 'Authorized Signatory',
              name: `${emp.manager} · HR Dept.`,
            },
            { title: "Employee's Acceptance", name: emp.name },
          ),
          gap(240),
          footer(
            `Confidential Offer Letter  ·  ${co.name}  ·  ${co.email}`,
            '3730A3',
          ),
        ],
      },
    ],
  })
}

function makeJoiningLetter(emp: any, co: any) {
  return new Document({
    sections: [
      {
        properties: {
          page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } },
        },
        children: [
          headerBanner(co, '1D4ED8'),
          accentBar('60A5FA'),
          gap(240),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: 'JOINING LETTER',
                font: 'Calibri',
                size: 44,
                bold: true,
                color: '1E293B',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 0 },
            children: [
              new TextRun({
                text: `Date: ${today()}  ·  Ref: ${emp.employee_id}/JL/${year()}`,
                font: 'Calibri',
                size: 20,
                color: '64748B',
              }),
            ],
          }),
          gap(240),

          // Welcome banner
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: noBorder.top,
              bottom: noBorder.bottom,
              left: noBorder.left,
              right: noBorder.right,
              insideHorizontal: noBorder.top,
              insideVertical: noBorder.top,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: {
                      fill: 'DBEAFE',
                      type: ShadingType.CLEAR,
                      color: 'auto',
                    },
                    borders: {
                      top: noBorder.top,
                      bottom: noBorder.bottom,
                      left: {
                        style: BorderStyle.SINGLE,
                        size: 12,
                        color: '1D4ED8',
                      },
                      right: noBorder.right,
                    },
                    margins: { top: 160, bottom: 160, left: 240, right: 240 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: `Welcome aboard, ${emp.name}!`,
                            font: 'Calibri',
                            size: 30,
                            bold: true,
                            color: '1D4ED8',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          gap(240),

          p(
            [r('Dear '), r(emp.name, { bold: true, color: '1D4ED8' }), r(',')],
            120,
          ),
          p(
            [
              r('We are delighted to confirm that you have officially joined '),
              r(co.name, { bold: true }),
              r(
                `. This letter serves as formal confirmation of your employment commencing ${emp.joining_date}.`,
              ),
            ],
            240,
          ),

          section('Your Employment Details', '1D4ED8'),
          gap(80),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({ children: [hCell('Field'), hCell('Details')] }),
              new TableRow({
                children: [lCell('Employee ID'), vCell(emp.employee_id)],
              }),
              new TableRow({ children: [lCell('Full Name'), aCell(emp.name)] }),
              new TableRow({
                children: [lCell('Designation'), vCell(emp.designation)],
              }),
              new TableRow({
                children: [lCell('Department'), aCell(emp.department)],
              }),
              new TableRow({
                children: [lCell('Date of Joining'), vCell(emp.joining_date)],
              }),
              new TableRow({
                children: [
                  lCell('Monthly Salary'),
                  aCell(`Rs. ${fmt(emp.salary)}`),
                ],
              }),
              new TableRow({
                children: [lCell('Reporting Manager'), vCell(emp.manager)],
              }),
            ],
          }),
          gap(240),

          p(
            [
              r('You will report to '),
              r(emp.manager, { bold: true }),
              r(
                '. Kindly carry all original documents on your first day. Your access credentials will be set up upon arrival.',
              ),
            ],
            200,
          ),
          p(
            [
              r('We wish you a rewarding and fulfilling career at '),
              r(co.name, { bold: true }),
              r('. Welcome to the team!'),
            ],
            320,
          ),

          sigBlock(
            { title: 'Authorized Signatory', name: 'HR Department' },
            { title: 'Employee Signature', name: emp.name },
          ),
          gap(240),
          footer(`${co.name}  ·  ${co.email}  ·  ${co.address}`, '1D4ED8'),
        ],
      },
    ],
  })
}

function makeExperienceLetter(emp: any, co: any) {
  return new Document({
    sections: [
      {
        properties: {
          page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } },
        },
        children: [
          headerBanner(co, '0F766E'),
          accentBar('2DD4BF'),
          gap(240),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: 'EXPERIENCE LETTER',
                font: 'Calibri',
                size: 44,
                bold: true,
                color: '1E293B',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 0 },
            children: [
              new TextRun({
                text: `Date: ${today()}  ·  Ref: ${emp.employee_id}/EXP/${year()}`,
                font: 'Calibri',
                size: 20,
                color: '64748B',
              }),
            ],
          }),
          gap(240),

          p(
            [
              r('To Whomsoever It May Concern,', {
                bold: true,
                size: 26,
                color: '0F766E',
              }),
            ],
            200,
          ),
          p(
            [
              r('This is to certify that '),
              r(emp.name, { bold: true, color: '0F766E' }),
              r(` (Employee ID: `),
              r(emp.employee_id, { bold: true }),
              r(`) was employed with `),
              r(co.name, { bold: true }),
              r(' as '),
              r(emp.designation, { bold: true }),
              r(' in the '),
              r(emp.department, { bold: true }),
              r(' department from '),
              r(emp.joining_date, { bold: true }),
              r(' to '),
              r(today(), { bold: true }),
              r('.'),
            ],
            240,
          ),

          section('Employment Summary', '0F766E'),
          gap(80),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({ children: [hCell('Field'), hCell('Details')] }),
              new TableRow({ children: [lCell('Full Name'), vCell(emp.name)] }),
              new TableRow({
                children: [lCell('Employee ID'), aCell(emp.employee_id)],
              }),
              new TableRow({
                children: [lCell('Designation'), vCell(emp.designation)],
              }),
              new TableRow({
                children: [lCell('Department'), aCell(emp.department)],
              }),
              new TableRow({
                children: [lCell('Tenure From'), vCell(emp.joining_date)],
              }),
              new TableRow({ children: [lCell('Tenure To'), aCell(today())] }),
            ],
          }),
          gap(240),

          // Recommendation box
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: noBorder.top,
              bottom: noBorder.bottom,
              left: noBorder.left,
              right: noBorder.right,
              insideHorizontal: noBorder.top,
              insideVertical: noBorder.top,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: {
                      fill: 'F0FDFA',
                      type: ShadingType.CLEAR,
                      color: 'auto',
                    },
                    borders: {
                      top: noBorder.top,
                      bottom: noBorder.bottom,
                      left: {
                        style: BorderStyle.SINGLE,
                        size: 12,
                        color: '0F766E',
                      },
                      right: noBorder.right,
                    },
                    margins: { top: 160, bottom: 160, left: 240, right: 240 },
                    children: [
                      new Paragraph({
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: emp.name,
                            font: 'Calibri',
                            size: 24,
                            bold: true,
                            color: '0F766E',
                          }),
                          new TextRun({
                            text: ' demonstrated exceptional professionalism, technical competence, and dedication throughout their tenure with us. We sincerely wish them continued success and highly recommend them for any professional role they may seek.',
                            font: 'Calibri',
                            size: 24,
                            color: '1E293B',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          gap(320),

          sigBlock(
            { title: 'Authorized Signatory', name: 'HR Department' },
            { title: 'Company Seal', name: co.name },
          ),
          gap(240),
          footer(`Experience Letter  ·  ${co.name}  ·  ${co.email}`, '0F766E'),
        ],
      },
    ],
  })
}

function makeInternshipCert(emp: any, co: any) {
  return new Document({
    sections: [
      {
        properties: {
          page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } },
        },
        children: [
          // Top decorative header
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: noBorder.top,
              bottom: noBorder.bottom,
              left: noBorder.left,
              right: noBorder.right,
              insideHorizontal: noBorder.top,
              insideVertical: noBorder.top,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: {
                      fill: '4C1D95',
                      type: ShadingType.CLEAR,
                      color: 'auto',
                    },
                    borders: noBorder,
                    margins: { top: 320, bottom: 320, left: 400, right: 400 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 60 },
                        children: [
                          new TextRun({
                            text: co.name,
                            font: 'Calibri',
                            size: 48,
                            bold: true,
                            color: 'FFFFFF',
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 60 },
                        children: [
                          new TextRun({
                            text: '— Certificate of Internship —',
                            font: 'Calibri',
                            size: 26,
                            italics: true,
                            color: 'C4B5FD',
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: `${co.email}  ·  ${co.address}`,
                            font: 'Calibri',
                            size: 18,
                            color: 'A78BFA',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          accentBar('7C3AED'),
          accentBar('A78BFA'),
          gap(280),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: 'THIS IS TO CERTIFY THAT',
                font: 'Calibri',
                size: 22,
                color: '64748B',
                allCaps: true,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: emp.name,
                font: 'Calibri',
                size: 60,
                bold: true,
                color: '4C1D95',
                italics: true,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: emp.email ?? '',
                font: 'Calibri',
                size: 20,
                color: '94A3B8',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 0 },
            children: [
              new TextRun({
                text: 'has successfully completed an internship with ',
                font: 'Calibri',
                size: 24,
                color: '1E293B',
              }),
              new TextRun({
                text: co.name,
                font: 'Calibri',
                size: 24,
                bold: true,
                color: '4C1D95',
              }),
              new TextRun({
                text: ' as ',
                font: 'Calibri',
                size: 24,
                color: '1E293B',
              }),
              new TextRun({
                text: emp.designation,
                font: 'Calibri',
                size: 24,
                bold: true,
                color: '4C1D95',
              }),
              new TextRun({
                text: ` in the ${emp.department} department.`,
                font: 'Calibri',
                size: 24,
                color: '1E293B',
              }),
            ],
          }),
          gap(280),

          section('Internship Details', '7C3AED'),
          gap(80),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  cell('Intern ID', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '4C1D95',
                    size: 22,
                  }),
                  cell(emp.employee_id, { bg: 'FFFFFF', size: 22 }),
                  cell('Start Date', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '4C1D95',
                    size: 22,
                  }),
                  cell(emp.joining_date, { bg: 'FFFFFF', size: 22 }),
                ],
              }),
              new TableRow({
                children: [
                  cell('Role', {
                    bold: true,
                    color: '4C1D95',
                    bg: 'F3E8FF',
                    size: 22,
                  }),
                  cell(emp.designation, { bg: 'FAFAFA', size: 22 }),
                  cell('End Date', {
                    bold: true,
                    color: '4C1D95',
                    bg: 'F3E8FF',
                    size: 22,
                  }),
                  cell(today(), { bg: 'FAFAFA', size: 22 }),
                ],
              }),
              new TableRow({
                children: [
                  cell('Department', {
                    bold: true,
                    color: '4C1D95',
                    bg: 'F3E8FF',
                    size: 22,
                  }),
                  cell(emp.department, { bg: 'FFFFFF', size: 22 }),
                  cell('Supervisor', {
                    bold: true,
                    color: '4C1D95',
                    bg: 'F3E8FF',
                    size: 22,
                  }),
                  cell(emp.manager, { bg: 'FFFFFF', size: 22 }),
                ],
              }),
            ],
          }),
          gap(320),

          sigBlock(
            { title: 'Internship Supervisor', name: emp.manager },
            { title: 'HR Director', name: co.name },
          ),
          gap(240),
          footer(
            `Issued ${today()}  ·  Certificate No: CERT/${emp.employee_id}/${year()}`,
            '4C1D95',
          ),
        ],
      },
    ],
  })
}

function makePaySlip(
  emp: any,
  co: any,
  salary: number,
  basic: number,
  hra: number,
  allowance: number,
  pf: number,
  tax: number,
  net: number,
) {
  return new Document({
    sections: [
      {
        properties: {
          page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } },
        },
        children: [
          headerBanner(co, '1E3A5F'),
          accentBar('3B82F6'),
          gap(200),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: noBorder.top,
              bottom: noBorder.bottom,
              left: noBorder.left,
              right: noBorder.right,
              insideHorizontal: noBorder.top,
              insideVertical: noBorder.top,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    borders: noBorder,
                    children: [
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: 'PAY SLIP',
                            font: 'Calibri',
                            size: 44,
                            bold: true,
                            color: '1E293B',
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: `Pay Period: ${today()}`,
                            font: 'Calibri',
                            size: 20,
                            color: '64748B',
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    borders: noBorder,
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: 'NET PAY  ',
                            font: 'Calibri',
                            size: 22,
                            color: '64748B',
                          }),
                          new TextRun({
                            text: `Rs. ${fmt(net)}`,
                            font: 'Calibri',
                            size: 36,
                            bold: true,
                            color: '1E3A5F',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          gap(200),

          section('Employee Information', '1E3A5F'),
          gap(80),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  cell('Employee Name', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '1E3A5F',
                    size: 22,
                  }),
                  cell(emp.name, { bg: 'FFFFFF', size: 22 }),
                  cell('Employee ID', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '1E3A5F',
                    size: 22,
                  }),
                  cell(emp.employee_id, { bg: 'FFFFFF', size: 22 }),
                ],
              }),
              new TableRow({
                children: [
                  cell('Designation', {
                    bold: true,
                    color: '1E3A5F',
                    bg: 'EFF6FF',
                    size: 22,
                  }),
                  cell(emp.designation, { bg: 'F8FAFC', size: 22 }),
                  cell('Department', {
                    bold: true,
                    color: '1E3A5F',
                    bg: 'EFF6FF',
                    size: 22,
                  }),
                  cell(emp.department, { bg: 'F8FAFC', size: 22 }),
                ],
              }),
              new TableRow({
                children: [
                  cell('Date of Joining', {
                    bold: true,
                    color: '1E3A5F',
                    bg: 'EFF6FF',
                    size: 22,
                  }),
                  cell(emp.joining_date, { bg: 'FFFFFF', size: 22 }),
                  cell('Reporting Manager', {
                    bold: true,
                    color: '1E3A5F',
                    bg: 'EFF6FF',
                    size: 22,
                  }),
                  cell(emp.manager, { bg: 'FFFFFF', size: 22 }),
                ],
              }),
            ],
          }),
          gap(200),

          section('Salary Breakdown', '1E3A5F'),
          gap(80),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  cell('Earnings', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '166534',
                    size: 22,
                  }),
                  cell('Amount', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '166534',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                  cell('Deductions', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '991B1B',
                    size: 22,
                  }),
                  cell('Amount', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '991B1B',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableRow({
                children: [
                  cell('Basic Salary', {
                    bold: true,
                    color: '166534',
                    bg: 'F0FDF4',
                    size: 22,
                  }),
                  cell(`Rs. ${fmt(basic)}`, {
                    bg: 'FFFFFF',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                  cell('Provident Fund (8%)', {
                    bold: true,
                    color: '991B1B',
                    bg: 'FFF1F2',
                    size: 22,
                  }),
                  cell(`Rs. ${fmt(pf)}`, {
                    bg: 'FFFFFF',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableRow({
                children: [
                  cell('HRA (20%)', {
                    bold: true,
                    color: '166534',
                    bg: 'F0FDF4',
                    size: 22,
                  }),
                  cell(`Rs. ${fmt(hra)}`, {
                    bg: 'F8FAFC',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                  cell('Income Tax (2%)', {
                    bold: true,
                    color: '991B1B',
                    bg: 'FFF1F2',
                    size: 22,
                  }),
                  cell(`Rs. ${fmt(tax)}`, {
                    bg: 'F8FAFC',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableRow({
                children: [
                  cell('Special Allowance', {
                    bold: true,
                    color: '166534',
                    bg: 'F0FDF4',
                    size: 22,
                  }),
                  cell(`Rs. ${fmt(allowance)}`, {
                    bg: 'FFFFFF',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                  cell('', { bg: 'FFF1F2', size: 22 }),
                  cell('', { bg: 'FFFFFF', size: 22 }),
                ],
              }),
              new TableRow({
                children: [
                  cell('Gross Salary', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '166534',
                    size: 22,
                  }),
                  cell(`Rs. ${fmt(salary)}`, {
                    bold: true,
                    color: '166534',
                    bg: 'DCFCE7',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                  cell('Total Deductions', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '991B1B',
                    size: 22,
                  }),
                  cell(`Rs. ${fmt(pf + tax)}`, {
                    bold: true,
                    color: '991B1B',
                    bg: 'FFE4E6',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
            ],
          }),
          gap(200),

          // Net pay box
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: noBorder.top,
              bottom: noBorder.bottom,
              left: noBorder.left,
              right: noBorder.right,
              insideHorizontal: noBorder.top,
              insideVertical: noBorder.top,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: {
                      fill: '1E3A5F',
                      type: ShadingType.CLEAR,
                      color: 'auto',
                    },
                    borders: noBorder,
                    margins: { top: 200, bottom: 200, left: 300, right: 300 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: 'NET TAKE HOME PAY',
                            font: 'Calibri',
                            size: 22,
                            bold: true,
                            color: '93C5FD',
                            allCaps: true,
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: `Rs. ${fmt(net)}`,
                            font: 'Calibri',
                            size: 56,
                            bold: true,
                            color: 'FFFFFF',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          gap(240),
          footer(
            `System-generated pay slip  ·  ${co.name}  ·  No physical signature required`,
            '1E3A5F',
          ),
        ],
      },
    ],
  })
}

function makeInvoice(
  emp: any,
  co: any,
  salary: number,
  pf: number,
  tax: number,
  net: number,
) {
  return new Document({
    sections: [
      {
        properties: {
          page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } },
        },
        children: [
          // Invoice header — two column
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: noBorder.top,
              bottom: noBorder.bottom,
              left: noBorder.left,
              right: noBorder.right,
              insideHorizontal: noBorder.top,
              insideVertical: noBorder.top,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: {
                      fill: '0F172A',
                      type: ShadingType.CLEAR,
                      color: 'auto',
                    },
                    borders: noBorder,
                    margins: { top: 280, bottom: 280, left: 320, right: 320 },
                    children: [
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: co.name,
                            font: 'Calibri',
                            size: 48,
                            bold: true,
                            color: 'FFFFFF',
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: co.address,
                            font: 'Calibri',
                            size: 18,
                            color: '94A3B8',
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    shading: {
                      fill: '4F46E5',
                      type: ShadingType.CLEAR,
                      color: 'auto',
                    },
                    borders: noBorder,
                    margins: { top: 280, bottom: 280, left: 320, right: 320 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: 'INVOICE',
                            font: 'Calibri',
                            size: 60,
                            bold: true,
                            color: 'FFFFFF',
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: `INV-${emp.employee_id}-${year()}`,
                            font: 'Calibri',
                            size: 20,
                            color: 'C7D2FE',
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: today(),
                            font: 'Calibri',
                            size: 20,
                            color: 'C7D2FE',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          gap(200),

          // Billed from / to
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: noBorder.top,
              bottom: noBorder.bottom,
              left: noBorder.left,
              right: noBorder.right,
              insideHorizontal: noBorder.top,
              insideVertical: noBorder.top,
            },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: {
                      fill: 'F8FAFC',
                      type: ShadingType.CLEAR,
                      color: 'auto',
                    },
                    borders: {
                      top: {
                        style: BorderStyle.SINGLE,
                        size: 4,
                        color: '4F46E5',
                      },
                      bottom: noBorder.bottom,
                      left: noBorder.left,
                      right: noBorder.right,
                    },
                    margins: { top: 160, bottom: 160, left: 200, right: 200 },
                    children: [
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: 'FROM',
                            font: 'Calibri',
                            size: 18,
                            bold: true,
                            color: '94A3B8',
                            allCaps: true,
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: co.name,
                            font: 'Calibri',
                            size: 24,
                            bold: true,
                            color: '0F172A',
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: co.email,
                            font: 'Calibri',
                            size: 20,
                            color: '64748B',
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    shading: {
                      fill: 'EEF2FF',
                      type: ShadingType.CLEAR,
                      color: 'auto',
                    },
                    borders: {
                      top: {
                        style: BorderStyle.SINGLE,
                        size: 4,
                        color: '4F46E5',
                      },
                      bottom: noBorder.bottom,
                      left: noBorder.left,
                      right: noBorder.right,
                    },
                    margins: { top: 160, bottom: 160, left: 200, right: 200 },
                    children: [
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: 'TO',
                            font: 'Calibri',
                            size: 18,
                            bold: true,
                            color: '94A3B8',
                            allCaps: true,
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: emp.name,
                            font: 'Calibri',
                            size: 24,
                            bold: true,
                            color: '3730A3',
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: `${emp.designation}, ${emp.department}`,
                            font: 'Calibri',
                            size: 20,
                            color: '64748B',
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    shading: {
                      fill: 'F8FAFC',
                      type: ShadingType.CLEAR,
                      color: 'auto',
                    },
                    borders: {
                      top: {
                        style: BorderStyle.SINGLE,
                        size: 4,
                        color: '4F46E5',
                      },
                      bottom: noBorder.bottom,
                      left: noBorder.left,
                      right: noBorder.right,
                    },
                    margins: { top: 160, bottom: 160, left: 200, right: 200 },
                    children: [
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: 'DUE DATE',
                            font: 'Calibri',
                            size: 18,
                            bold: true,
                            color: '94A3B8',
                            allCaps: true,
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [
                          new TextRun({
                            text: today(),
                            font: 'Calibri',
                            size: 22,
                            bold: true,
                            color: '0F172A',
                          }),
                        ],
                      }),
                      new Paragraph({
                        spacing: { after: 0 },
                        children: [
                          new TextRun({
                            text: 'Net 30 days',
                            font: 'Calibri',
                            size: 20,
                            color: '64748B',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          gap(240),

          section('Invoice Items', '4F46E5'),
          gap(80),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  hCell('Description'),
                  hCell('Period'),
                  cell('Amount', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '3730A3',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableRow({
                children: [
                  vCell(
                    `Professional Services — ${emp.designation} (${emp.department})`,
                  ),
                  vCell(today()),
                  cell(`Rs. ${fmt(salary)}`, {
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
            ],
          }),
          gap(200),

          section('Summary', '4F46E5'),
          gap(80),
          new Table({
            width: { size: 50, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  lCell('Gross Amount'),
                  cell(`Rs. ${fmt(salary)}`, {
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableRow({
                children: [
                  cell('PF Deduction', { color: '991B1B', size: 22 }),
                  cell(`- Rs. ${fmt(pf)}`, {
                    color: '991B1B',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableRow({
                children: [
                  cell('Income Tax', { color: '991B1B', size: 22 }),
                  cell(`- Rs. ${fmt(tax)}`, {
                    color: '991B1B',
                    size: 22,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
              new TableRow({
                children: [
                  cell('NET PAYABLE', {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '4F46E5',
                    size: 24,
                  }),
                  cell(`Rs. ${fmt(net)}`, {
                    bold: true,
                    color: 'FFFFFF',
                    bg: '4F46E5',
                    size: 24,
                    align: AlignmentType.RIGHT,
                  }),
                ],
              }),
            ],
          }),
          gap(320),
          footer(
            `Thank you for your services  ·  ${co.name}  ·  ${co.email}`,
            '0F172A',
          ),
        ],
      },
    ],
  })
}

// ── helpers ───────────────────────────────────────────────────────────────────

async function getCompany() {
  try {
    await connectDB()
    const doc = (await Settings.findOne().lean()) as any
    const c = doc?.company ?? {}
    const address = [c.address1, c.address2, c.city, c.pincode]
      .filter(Boolean)
      .join(', ')
    return {
      name: c.name ?? '',
      email: c.email ?? '',
      phone: c.phone ?? '',
      address: address ?? '',
    }
  } catch {
    return { name: '', email: '', phone: '', address: '' }
  }
}

async function logDoc(employeeName: string, docType: string, format: string) {
  try {
    await connectDB()
    await DocLog.create({
      employeeName,
      docType,
      format,
      generatedAt: new Date(),
    })
  } catch (err) {
    console.error('Failed to log doc:', err)
  }
}

// ── main handler ──────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const { templateName, employeeData, format } = await req.json()
    const emp = employeeData
    if (!emp)
      return NextResponse.json(
        { error: 'Employee data missing' },
        { status: 400 },
      )

    const co = await getCompany()
    const salary = Number(emp.salary) || 0
    const basic = Math.round(salary * 0.5)
    const hra = Math.round(salary * 0.2)
    const allowance = Math.round(salary * 0.2)
    const pf = Math.round(salary * 0.08)
    const tax = Math.round(salary * 0.02)
    const net = salary - pf - tax

    const docMap: Record<string, Document> = {
      'offer-letter': makeOfferLetter(emp, co),
      'joining-letter': makeJoiningLetter(emp, co),
      'experience-letter': makeExperienceLetter(emp, co),
      'internship-certificate': makeInternshipCert(emp, co),
      'pay-slip': makePaySlip(
        emp,
        co,
        salary,
        basic,
        hra,
        allowance,
        pf,
        tax,
        net,
      ),
      invoice: makeInvoice(emp, co, salary, pf, tax, net),
    }

    const doc = docMap[templateName]
    if (!doc)
      return NextResponse.json(
        { error: `Unknown template: ${templateName}` },
        { status: 400 },
      )

    const docxBuffer = await Packer.toBuffer(doc)
    logDoc(emp.name ?? '', templateName, format)

    if (format === 'docx') {
      return new NextResponse(new Uint8Array(docxBuffer), {
        headers: {
          'Content-Type':
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': `attachment; filename="${templateName}-${emp.name}.docx"`,
        },
      })
    }

    const mammoth = await import('mammoth')
    const { value: html } = await mammoth.convertToHtml({ buffer: docxBuffer })

    let browser
    if (process.env.NODE_ENV === 'production') {
      const chromium = await import('@sparticuz/chromium-min')
      const executablePath = await chromium.default.executablePath(
        'https://github.com/Sparticuz/chromium/releases/download/v131.0.1/chromium-v131.0.1-pack.tar',
      )
      browser = await puppeteer.launch({
        args: chromium.default.args,
        executablePath,
        headless: true,
      })
    } else {
      const localChrome =
        process.platform === 'win32'
          ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
          : process.platform === 'darwin'
            ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
            : '/usr/bin/google-chrome'
      browser = await puppeteer.launch({
        executablePath: localChrome,
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      })
    }
    const page = await browser.newPage()
    await page.setContent(
      `<!DOCTYPE html><html><head><meta charset="utf-8"/>
      <style>
        body { font-family: Calibri, Arial, sans-serif; margin: 0; padding: 40px 56px; line-height: 1.7; color: #111; font-size: 13px; background: #fff; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        td, th { border: 1px solid #E2E8F0; padding: 10px 16px; font-size: 12.5px; }
        th { background: #3730A3; color: white; font-weight: 600; }
        tr:nth-child(even) td { background: #F8FAFC; }
        p { margin: 6px 0; }
        h1,h2,h3 { color: #1E293B; }
      </style></head><body>${html}</body></html>`,
      { waitUntil: 'load' },
    )
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
    })
    await browser.close()

    return new NextResponse(Buffer.from(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${templateName}-${emp.name}.pdf"`,
      },
    })
  } catch (err: any) {
    console.error('Generate Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
