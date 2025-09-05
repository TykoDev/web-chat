/*
Copyright 2025 New Vector Ltd.

SPDX-License-Identifier: AGPL-3.0-only OR GPL-3.0-only OR LicenseRef-Element-Commercial
Please see LICENSE files in the repository root for full details.
*/

import React from "react";
import { mocked } from "jest-mock";
import { type Room, RoomMember, type User } from "matrix-js-sdk/src/matrix";
import { logRoles, render, screen } from "jest-matrix-react";

import { mkStubRoom, stubClient } from "../../../../../test-utils";
import { useUserInfoBasicOptionsSection, type UserInfoBasicOptionsState } from "../../../../../../src/components/viewmodels/right_panel/user_info/UserInfoBasicOptionsViewModel";
import { UserInfoBasicOptions } from "../../../../../../src/components/views/right_panel/user_info/UserInfoBasicOptions";

jest.mock("../../../../../../src/components/viewmodels/right_panel/user_info/UserInfoBasicOptionsViewModel", () => ({
    useUserInfoBasicOptionsSection: jest.fn(),
}));

jest.mock("../../../../../src/customisations/helpers/UIComponents", () => {
    const original = jest.requireActual("../../../../../src/customisations/helpers/UIComponents");
    return {
        shouldShowComponent: jest.fn().mockImplementation(original.shouldShowComponent),
    };
});

describe("<UserOptionsSection />", () => {
    const defaultValue: UserInfoBasicOptionsState = {
        showInviteButton: false,
        showInsertPillButton: false,
        readReceiptButtonDisabled: false,
        onInsertPillButton: () => jest.fn(),
        onReadReceiptButton: () => jest.fn(),
        onShareUserClick: () => jest.fn(),
        onInviteUserButton: (evt: Event) => jest.fn()
    }

    const defaultRoomId = "!fkfk";
    const defaultUserId = "@user:example.com";

    const defaultMember = new RoomMember(defaultRoomId, defaultUserId);
    let defaultRoom: Room;

    let defaultProps: { isMe: boolean, member: User | RoomMember, room: Room};


    beforeEach(() => {
        const matrixClient = stubClient();
        defaultRoom = mkStubRoom(defaultRoomId, defaultRoomId, matrixClient);
        defaultProps = {
            isMe: false,
            member: defaultMember,
            room: defaultRoom
        };
    });

    afterEach(() => {
        jest.resetAllMocks();
    });


    it("should always display sharedButton when user is not me", () => {
        // User is not me by default
        mocked(useUserInfoBasicOptionsSection).mockReturnValue(defaultValue);
        render(<UserInfoBasicOptions {...defaultProps} />);
        const sharedButton = screen.getByRole("button", { name: "Share profile" });
        expect(sharedButton).toBeInTheDocument();
    });
    
    it("should always display sharedButton when user is me", () => {
        mocked(useUserInfoBasicOptionsSection).mockReturnValue(defaultValue);
        const propsWithMe = { ...defaultProps, isMe: true };
        const { container } = render(<UserInfoBasicOptions {...propsWithMe} />);
        logRoles(container);
        const sharedButton2 = screen.getByRole("button", { name: "Share profile" });
        expect(sharedButton2).toBeInTheDocument();
    });

    it("should show insert pill button when user is not me and showinsertpill is true", () => {
        // User is not me and showInsertpill is true
        mocked(useUserInfoBasicOptionsSection).mockReturnValue({ ...defaultValue, showInsertPillButton: true});
        const { container } = render(<UserInfoBasicOptions {...defaultProps} />);
        logRoles(container);
        const insertPillButton = screen.getByRole("button", { name: "Mention" });
        expect(insertPillButton).toBeInTheDocument();
    });
    
    it("should not show insert pill button when user is not me and showinsertpill is false", () => {
        mocked(useUserInfoBasicOptionsSection).mockReturnValue({ ...defaultValue, showInsertPillButton: false });
        render(<UserInfoBasicOptions {...defaultProps} />);
        const insertPillButton = screen.queryByRole("button", { name: "Mention" });
        expect(insertPillButton).not.toBeInTheDocument();
    });
    
    it("should not show insert pill button when user is me", () => {
        // User is me, should not see the insert button even when show insertpill is true
        mocked(useUserInfoBasicOptionsSection).mockReturnValue({ ...defaultValue, showInsertPillButton: true});
        const propsWithMe = { ...defaultProps, isMe: true };
        render(<UserInfoBasicOptions {...propsWithMe} />);
        const insertPillButton = screen.queryByRole("button", { name: "Mention" });
        expect(insertPillButton).not.toBeInTheDocument();
    });
    
    it("should not show readreceiptbutton when user is me", () => {
        mocked(useUserInfoBasicOptionsSection).mockReturnValue({ ...defaultValue, readReceiptButtonDisabled: true });
        const propsWithMe = { ...defaultProps, isMe: true };
        const { container } = render(<UserInfoBasicOptions {...propsWithMe} />);
        logRoles(container);
        const readReceiptButton = screen.queryByRole("button", { name: "Jump to read receipt" });
        expect(readReceiptButton).not.toBeInTheDocument();
    });
    
    it("should show disable readreceiptbutton when readReceiptButtonDisabled is true", () => {
        mocked(useUserInfoBasicOptionsSection).mockReturnValue({ ...defaultValue, readReceiptButtonDisabled: true });
        const { container } = render(<UserInfoBasicOptions {...defaultProps} />);
        logRoles(container);
        const readReceiptButton = screen.getByRole("button", { name: "Jump to read receipt" });
        expect(readReceiptButton).toBeDisabled();
    });

    it("should show not disable readreceiptbutton when readReceiptButtonDisabled is false", () => {
        mocked(useUserInfoBasicOptionsSection).mockReturnValue({ ...defaultValue, readReceiptButtonDisabled: false });
        const { container } = render(<UserInfoBasicOptions {...defaultProps} />);
        logRoles(container);
        const readReceiptButton = screen.getByRole("button", { name: "Jump to read receipt" });
        expect(readReceiptButton).not.toBeDisabled();
    });


    it("should show correct state of invite button", () => {
        mocked(shouldShowComponent).withImplementation(
            (component) => {
                return component !== UIComponent.CreateRooms;
            },
            () => {
                render(
                    <MatrixClientContext.Provider value={mockClient}>
                        <UserInfo {...defaultProps} />
                    </MatrixClientContext.Provider>,
                );

                expect(screen.queryByRole("button", { name: "Message" })).toBeNull();
            },
        );
    });
    
    it("should show directMessageButton when user is not me", () => {
        // User is not me, direct message button should display
        mocked(useUserInfoBasicOptionsSection).mockReturnValue(defaultValue);
        render(<UserInfoBasicOptions {...defaultProps} />);
        const sharedButton = screen.getByRole("button", { name: "Send message" });
        expect(sharedButton).toBeInTheDocument();
    });

    it("should not show directMessageButton when user is me", () => {
        mocked(useUserInfoBasicOptionsSection).mockReturnValue(defaultValue);
        const propsWithMe = { ...defaultProps, isMe: true };
        render(<UserInfoBasicOptions {...propsWithMe} />);
        const sharedButton2 = screen.queryByRole("button", { name: "Send message" });
        expect(sharedButton2).not.toBeInTheDocument();
    });
});
