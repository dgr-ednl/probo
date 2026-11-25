// Copyright (c) 2025-2026 Probo Inc <hello@probo.com>.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import type { INodeProperties, IExecuteFunctions, INodeExecutionData } from 'n8n-workflow';
import { organizationLocator } from '../../locators';
import { proboApiRequest } from '../../GenericFunctions';

export const description: INodeProperties[] = [
	organizationLocator({
		resource: ['risk'],
		operation: ['create'],
	}),
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['risk'],
				operation: ['create'],
			},
		},
		default: '',
		description: 'The name of the risk',
		required: true,
	},
	{
		displayName: 'Category',
		name: 'category',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['risk'],
				operation: ['create'],
			},
		},
		default: '',
		description: 'The category of the risk',
		required: true,
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['risk'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Availability',
				name: 'availability',
				type: 'options',
				options: [
					{
						name: 'Not Applicable',
						value: 'NOT_APPLICABLE',
					},
					{
						name: 'Primary',
						value: 'PRIMARY',
					},
					{
						name: 'Secondary',
						value: 'SECONDARY',
					},
				],
				default: 'NOT_APPLICABLE',
				description: 'The availability classification for the risk',
			},
			{
				displayName: 'Confidentiality',
				name: 'confidentiality',
				type: 'options',
				options: [
					{
						name: 'Not Applicable',
						value: 'NOT_APPLICABLE',
					},
					{
						name: 'Primary',
						value: 'PRIMARY',
					},
					{
						name: 'Secondary',
						value: 'SECONDARY',
					},
				],
				default: 'NOT_APPLICABLE',
				description: 'The confidentiality classification for the risk',
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
				description: 'The description of the risk',
			},
			{
				displayName: 'Integrity',
				name: 'integrity',
				type: 'options',
				options: [
					{
						name: 'Not Applicable',
						value: 'NOT_APPLICABLE',
					},
					{
						name: 'Primary',
						value: 'PRIMARY',
					},
					{
						name: 'Secondary',
						value: 'SECONDARY',
					},
				],
				default: 'NOT_APPLICABLE',
				description: 'The integrity classification for the risk',
			},
			{
				displayName: 'Note',
				name: 'note',
				type: 'string',
				default: '',
				description: 'Additional notes about the risk',
			},
		],
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData> {
	const organizationId = this.getNodeParameter('organizationId', itemIndex, '', { extractValue: true }) as string;
	const name = this.getNodeParameter('name', itemIndex) as string;
	const category = this.getNodeParameter('category', itemIndex) as string;
	const additionalFields = this.getNodeParameter('additionalFields', itemIndex, {}) as {
		description?: string;
		availability?: string;
		integrity?: string;
		confidentiality?: string;
		note?: string;
	};

	const query = `
		mutation CreateRisk($input: CreateRiskInput!) {
			createRisk(input: $input) {
				riskEdge {
					node {
						id
						referenceId
						name
						description
						category
						availability
						integrity
						confidentiality
						note
						createdAt
						updatedAt
					}
				}
			}
		}
	`;

	const input: Record<string, unknown> = {
		organizationId,
		name,
		category,
	};
	if (additionalFields.description) input.description = additionalFields.description;
	if (additionalFields.availability) input.availability = additionalFields.availability;
	if (additionalFields.integrity) input.integrity = additionalFields.integrity;
	if (additionalFields.confidentiality) input.confidentiality = additionalFields.confidentiality;
	if (additionalFields.note) input.note = additionalFields.note;

	const responseData = await proboApiRequest.call(this, query, { input });

	return {
		json: responseData,
		pairedItem: { item: itemIndex },
	};
}
